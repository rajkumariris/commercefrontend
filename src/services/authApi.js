const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const AUTH_BASE = `${API_BASE}/api/v1/auth`;
export const AUTH_STORAGE_KEY = 'amazora_auth_v1';

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function normalizeToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return null;
  return rawToken.replace(/^Bearer\s+/i, '').trim() || null;
}

export function getAuthToken() {
  const auth = getStoredAuth();
  return normalizeToken(auth?.token);
}

async function parseAuthResponse(res) {
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    let message = '';
    if (data && typeof data === 'object') {
      if (data.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) {
        message = Object.values(data.errors).join(' · ');
      } else if (Array.isArray(data.errors)) {
        message = data.errors.map((e) => e.defaultMessage || e.message || String(e)).join(' · ');
      } else if (Array.isArray(data.fieldErrors)) {
        message = data.fieldErrors.map((e) => e.defaultMessage || e.message || String(e)).join(' · ');
      } else {
        message = data.message || data.detail || data.error || '';
      }
    } else if (typeof data === 'string') {
      message = data;
    }

    const error = new Error(message || `Request failed with status ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function registerCustomer(payload) {
  const res = await fetch(`${AUTH_BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseAuthResponse(res);
}

export async function loginUser(payload) {
  const res = await fetch(`${AUTH_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseAuthResponse(res);
}

export async function registerSeller(payload = {}, tokenOverride) {
  const token = normalizeToken(tokenOverride) || getAuthToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${AUTH_BASE}/register-seller`, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseAuthResponse(res);
}
