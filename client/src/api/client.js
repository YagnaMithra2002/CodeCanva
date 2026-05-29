import { supabase } from '../lib/supabase.js';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function getAuthHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) {
    throw new Error('Not authenticated');
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function apiFetch(path, options = {}) {
  const headers = await getAuthHeaders();
  const url = `${API_BASE}${path}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  const contentType = res.headers.get('content-type');
  const isJson = contentType?.includes('application/json');

  if (!res.ok) {
    const body = isJson ? await res.json() : { error: res.statusText };
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;

  if (contentType?.includes('application/zip')) {
    return res;
  }

  return isJson ? res.json() : res;
}
