import { getSupabaseAdmin } from '../services/supabaseAdmin.js';
import { env } from '../config/env.js';
import { createProjectZip } from '../services/zipService.js';
import fs from 'fs/promises';
import path from 'path';
import { scheduleGeneration } from '../services/generationWorker.js';

async function getOwnedProject(projectId, userId) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function triggerGeneration(req, res) {
  const { projectId } = req.params;
  const project = await getOwnedProject(projectId, req.user.id);

  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }

  if (project.status === 'generating') {
    return res.status(409).json({ error: 'Generation already in progress' });
  }

  if (project.status === 'completed') {
    return res.status(400).json({ error: 'Project already completed' });
  }

  const supabase = getSupabaseAdmin();
  const { data: fileData, error: downloadError } = await supabase.storage
    .from(env.storageBucket)
    .download(project.storage_path);

  if (downloadError) {
    return res.status(500).json({ error: 'Failed to download project image' });
  }

  const buffer = Buffer.from(await fileData.arrayBuffer());
  const ext = path.extname(project.storage_path) || '.png';
  const tempDir = path.join(process.cwd(), 'temp');
  await fs.mkdir(tempDir, { recursive: true });
  const tempPath = path.join(tempDir, `${projectId}${ext}`);
  await fs.writeFile(tempPath, buffer);

  const mimeMap = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
  };

  scheduleGeneration(projectId, tempPath, mimeMap[ext] || 'image/png');

  res.json({ message: 'Generation started', status: 'generating' });
}

export async function getGeneratedCode(req, res) {
  const { projectId } = req.params;
  const project = await getOwnedProject(projectId, req.user.id);

  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const supabase = getSupabaseAdmin();
  const { data: generation, error } = await supabase
    .from('generations')
    .select('component_code, created_at')
    .eq('project_id', projectId)
    .maybeSingle();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({
    status: project.status,
    componentCode: generation?.component_code || null,
    generatedAt: generation?.created_at || null,
  });
}

export async function downloadZip(req, res) {
  const { projectId } = req.params;
  const project = await getOwnedProject(projectId, req.user.id);

  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }

  if (project.status !== 'completed') {
    return res.status(400).json({ error: 'Generation not completed yet' });
  }

  const supabase = getSupabaseAdmin();
  const { data: generation, error } = await supabase
    .from('generations')
    .select('component_code')
    .eq('project_id', projectId)
    .single();

  if (error || !generation?.component_code) {
    return res.status(404).json({ error: 'Generated code not found' });
  }

  const zipBuffer = await createProjectZip(generation.component_code);
  const safeName = (project.name || 'project').replace(/[^a-z0-9-_]/gi, '-');

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}-codecanva.zip"`);
  res.send(zipBuffer);
}
