import path from 'path';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { getSupabaseAdmin } from '../services/supabaseAdmin.js';
import { env } from '../config/env.js';
import { scheduleGeneration } from '../services/generationWorker.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png'];

export async function createProject(req, res) {
  const { name } = req.body;
  const file = req.file;

  if (!name?.trim()) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  if (!file) {
    return res.status(400).json({ error: 'Image file is required' });
  }

  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    return res.status(400).json({ error: 'Only .jpg, .jpeg, and .png images are allowed' });
  }

  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) {
    return res.status(400).json({ error: 'Invalid file extension' });
  }

  const supabase = getSupabaseAdmin();
  const projectId = uuidv4();
  const userId = req.user.id;
  const fileName = `design${ext}`;
  const storagePath = `${userId}/${projectId}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from(env.storageBucket)
    .upload(storagePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (uploadError) {
    return res.status(500).json({ error: `Storage upload failed: ${uploadError.message}` });
  }

  const { data: publicData } = supabase.storage
    .from(env.storageBucket)
    .getPublicUrl(storagePath);

  const { data: project, error: dbError } = await supabase
    .from('projects')
    .insert({
      id: projectId,
      user_id: userId,
      name: name.trim(),
      image_url: publicData?.publicUrl || null,
      storage_path: storagePath,
      status: 'uploaded',
    })
    .select()
    .single();

  if (dbError) {
    await supabase.storage.from(env.storageBucket).remove([storagePath]);
    return res.status(500).json({ error: dbError.message });
  }

  const tempDir = path.join(process.cwd(), 'temp');
  await fs.mkdir(tempDir, { recursive: true });
  const tempPath = path.join(tempDir, `${projectId}${ext}`);
  await fs.writeFile(tempPath, file.buffer);

  scheduleGeneration(projectId, tempPath, file.mimetype);

  res.status(201).json({ project });
}

export async function listProjects(req, res) {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('projects')
    .select('id, name, image_url, status, created_at, updated_at')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ projects: data || [] });
}

export async function getProject(req, res) {
  const { id } = req.params;
  const supabase = getSupabaseAdmin();

  const { data: project, error } = await supabase
    .from('projects')
    .select('id, name, image_url, storage_path, status, created_at, updated_at')
    .eq('id', id)
    .eq('user_id', req.user.id)
    .single();

  if (error || !project) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const { data: generation } = await supabase
    .from('generations')
    .select('id, component_code, zip_url, created_at')
    .eq('project_id', id)
    .maybeSingle();

  res.json({ project, generation: generation || null });
}

export async function deleteProject(req, res) {
  const { id } = req.params;
  const supabase = getSupabaseAdmin();

  const { data: project, error: fetchError } = await supabase
    .from('projects')
    .select('id, storage_path')
    .eq('id', id)
    .eq('user_id', req.user.id)
    .single();

  if (fetchError || !project) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const pathsToRemove = [project.storage_path, `${id}/export.zip`].filter(Boolean);

  if (pathsToRemove.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(env.storageBucket)
      .remove(pathsToRemove);

    if (storageError) {
      console.warn(`[delete] Storage cleanup warning for ${id}:`, storageError.message);
    }
  }

  const { error: deleteError } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .eq('user_id', req.user.id);

  if (deleteError) {
    return res.status(500).json({ error: deleteError.message });
  }

  res.json({ message: 'Project deleted' });
}
