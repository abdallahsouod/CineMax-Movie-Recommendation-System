// Central HTTP client: base URL, JWT header, JSON parsing, error normalisation.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const TOKEN_KEY = 'cinemax_token';

export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch {} },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch {} },
};

export class ApiError extends Error {
  constructor(message, status, body) { super(message); this.status = status; this.body = body; }
}

export async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  else if (auth) throw new ApiError('Please log in to continue.', 401);

  let res;
  try {
    res = await fetch(API_BASE_URL + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(`Cannot reach the API at ${API_BASE_URL}. Is the backend running?`, 0);
  }
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  if (!res.ok || (json && json.success === false)) {
    if (res.status === 401) tokenStore.clear();
    throw new ApiError(json?.message || json?.error || `Request failed (${res.status})`, res.status, json);
  }
  return json;
}

// Backend wraps payloads as { success, count, data }. Unwrap safely.
export const unwrap = (json) => (json && typeof json === 'object' && 'data' in json ? json.data : json);
export const asArray = (json) => {
  const d = unwrap(json);
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') return d.movies || d.items || d.results || d.reviews || d.ratings || d.list || [];
  return [];
};
