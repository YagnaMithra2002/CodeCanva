import fs from 'fs/promises';
import { getSupabaseAdmin } from './supabaseAdmin.js';
import { generateCodeFromImage } from './kimiService.js';
import { cleanComponentCode } from './codeCleaner.js';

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

    // ZIP download is generated on demand from component_code; skip storage upload
    // so a storage failure does not fail an otherwise successful generation.
    const { error: genError } = await supabase.from('generations').upsert(
      {
        project_id: projectId,
        component_code: componentCode,
        zip_url: null,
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

/** Mark projects left in `generating` after a crash/restart as failed. */
export async function recoverStaleGenerations() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('projects')
    .update({ status: 'failed' })
    .eq('status', 'generating')
    .select('id');

  if (error) {
    throw error;
  }

  return data?.length || 0;
}
