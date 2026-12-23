import { getAuthToken } from './authApi';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const ADDRESSES_URL = `${API_BASE}/api/addresses`;

function buildHeaders(extra = {}) {
  const headers = { ...extra };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseAddressResponse(res) {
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
    if (res.status === 401) {
      const error = new Error('Please sign in to manage your delivery addresses.');
      error.status = 401;
      error.data = data;
      throw error;
    }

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

    const error = new Error(message || `Address request failed with status ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function fetchAddresses() {
  const token = getAuthToken();
  if (!token) {
    const error = new Error('Please sign in to view your saved addresses.');
    error.status = 401;
    throw error;
  }

  const res = await fetch(ADDRESSES_URL, {
    method: 'GET',
    headers: buildHeaders({ Accept: 'application/json' }),
    credentials: 'include',
  });

  const data = await parseAddressResponse(res);
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.content)) return data.content;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}

export async function createAddress(addressPayload) {
  const token = getAuthToken();
  if (!token) {
    const error = new Error('Please sign in to add a delivery address.');
    error.status = 401;
    throw error;
  }

  const res = await fetch(ADDRESSES_URL, {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(addressPayload),
  });

  return parseAddressResponse(res);
}
