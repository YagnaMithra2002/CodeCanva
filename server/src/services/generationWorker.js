import fs from 'fs/promises';
import path from 'path';
import { getSupabaseAdmin } from './supabaseAdmin.js';
import { env } from '../config/env.js';
import { generateCodeFromImage } from './kimiService.js';
import { cleanComponentCode } from './codeCleaner.js';
import { createProjectZip } from './zipService.js';

const activeJobs = new Set();

export async function runGeneration(projectId, localImagePath, mimeType) {
  if (activeJobs.has(projectId)) {
    return;
  }

  activeJobs.add(projectId);
  const supabase = getSupabaseAdmin();

  try {
    await supabase
      .from('projects')
      .update({ status: 'generating' })
      .eq('id', projectId);

    const rawCode = await generateCodeFromImage(localImagePath, mimeType);
    const componentCode = cleanComponentCode(rawCode);

    if (!componentCode) {
      throw new Error('Model returned empty code after cleaning');
    }

    const zipBuffer = await createProjectZip(componentCode);
    const zipPath = `${projectId}/export.zip`;

    const { error: uploadError } = await supabase.storage
      .from(env.storageBucket)
      .upload(zipPath, zipBuffer, {
        contentType: 'application/zip',
        upsert: true,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: zipPublic } = supabase.storage
      .from(env.storageBucket)
      .getPublicUrl(zipPath);

    const { error: genError } = await supabase.from('generations').upsert(
      {
        project_id: projectId,
        component_code: componentCode,
        zip_url: zipPublic?.publicUrl || null,
      },
      { onConflict: 'project_id' }
    );

    if (genError) {
      throw genError;
    }

    await supabase
      .from('projects')
      .update({ status: 'completed' })
      .eq('id', projectId);
  } catch (err) {
    console.error(`[generation] Project ${projectId} failed:`, err.message);
    await supabase
      .from('projects')
      .update({ status: 'failed' })
      .eq('id', projectId);
  } finally {
    activeJobs.delete(projectId);
    try {
      await fs.unlink(localImagePath);
    } catch {
      // temp file may already be removed
    }
  }
}

export function scheduleGeneration(projectId, localImagePath, mimeType) {
  setImmediate(() => {
    runGeneration(projectId, localImagePath, mimeType).catch((err) => {
      console.error('[generation] Unhandled error:', err);
    });
  });
}
