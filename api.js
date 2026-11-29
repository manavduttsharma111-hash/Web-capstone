const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
let accessToken = null;
export const setToken = token => { accessToken = token; };
export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let response = await fetch(`${BASE}${path}`, { ...options, headers, credentials: 'include' });
  if (response.status === 401 && path !== '/auth/refresh' && path !== '/auth/login') {
    const refreshed = await fetch(`${BASE}/auth/refresh`, { method: 'POST', credentials: 'include' });
    if (refreshed.ok) {
      const data = await refreshed.json(); setToken(data.accessToken);
      headers.Authorization = `Bearer ${data.accessToken}`;
      response = await fetch(`${BASE}${path}`, { ...options, headers, credentials: 'include' });
    }
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}
