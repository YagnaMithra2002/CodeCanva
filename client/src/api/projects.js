import { apiFetch } from './client.js';
import { supabase } from '../lib/supabase.js';

export async function fetchProjects() {
  const data = await apiFetch('/api/projects');
  return data.projects;
}

export async function fetchProject(id) {
  return apiFetch(`/api/projects/${id}`);
}

export async function deleteProject(id) {
  return apiFetch(`/api/projects/${id}`, { method: 'DELETE' });
}

export async function createProject(name, imageFile) {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('image', imageFile);

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const API_BASE = import.meta.env.VITE_API_URL || '';
  const res = await fetch(`${API_BASE}/api/projects`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const body = await res.json();
  if (!res.ok) throw new Error(body.error || 'Failed to create project');
  return body.project;
}
