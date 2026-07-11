import { apiFetch } from './client.js';
import { supabase } from '../lib/supabase.js';

export async function fetchGenerationStatus(projectId) {
  return apiFetch(`/api/generate/${projectId}/code`);
}

export async function triggerGeneration(projectId) {
  return apiFetch(`/api/generate/${projectId}`, { method: 'POST' });
}

export async function downloadProjectZip(projectId, fileName) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) {
    throw new Error('Not authenticated');
  }

  const API_BASE = import.meta.env.VITE_API_URL || '';

  const res = await fetch(`${API_BASE}/api/generate/${projectId}/zip`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Download failed');
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'codecanva-export.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
