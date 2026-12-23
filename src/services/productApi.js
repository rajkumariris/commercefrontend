import { getAuthToken } from './authApi';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const BACKEND_ORIGIN = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const SELLER_PRODUCTS_URL = `${API_BASE}/api/v1/seller/products`;
const STORE_PRODUCTS_URL = `${API_BASE}/api/v1/store/products`;

export function resolveImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (normalizedPath.startsWith('/api/')) {
    return `${API_BASE}${normalizedPath}`;
  }
  return `${BACKEND_ORIGIN}${normalizedPath}`;
}

function buildHeaders(extra = {}) {
  const headers = { ...extra };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function toBackendProductPayload(product) {
  const rawStatus = String(product.status || 'ACTIVE').toUpperCase();
  const status = rawStatus === 'DRAFT' ? 'DRAFT' : 'ACTIVE';

  return {
    sku: String(product.sku || '').trim().toUpperCase(),
    name: String(product.name || product.title || '').trim(),
    description: product.description ? String(product.description).trim() : '',
    category: String(product.category || '').trim(),
    price: Number(Number(product.price).toFixed(2)),
    currency: String(product.currency || 'USD').trim().toUpperCase(),
    stockQuantity: Math.max(0, Math.floor(Number(product.stockQuantity ?? product.stock ?? 0))),
    imageUrl: product.imageUrl ? String(product.imageUrl).trim() : null,
    status,
  };
}

export function fromBackendProduct(item) {
  if (!item || typeof item !== 'object') return item;
  const rawStatus = String(item.status || 'ACTIVE').toUpperCase();
  const uiStatus = rawStatus === 'DRAFT' ? 'Draft' : 'Active';
  const rawImg = item.imageUrl || item.image || item.imagePath || item.thumbnailUrl || '';

  return {
    ...item,
    title: item.title || item.name || '',
    name: item.name || item.title || '',
    stock: item.stock ?? item.stockQuantity ?? 0,
    stockQuantity: item.stockQuantity ?? item.stock ?? 0,
    currency: item.currency || 'USD',
    imageUrl: resolveImageUrl(rawImg),
    status: uiStatus,
    brand: item.brand || 'Seller Brand',
    condition: item.condition || 'New',
    fulfillment: item.fulfillment || 'FBA',
  };
}

async function parseResponse(res) {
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
      const error = new Error('Unauthorized (401): Missing or expired JWT. Please log in again.');
      error.status = 401;
      error.data = data;
      throw error;
    }
    if (res.status === 403) {
      const error = new Error(
        'Forbidden (403): Your JWT does not have SELLER role. Please log out and log in again after seller registration.'
      );
      error.status = 403;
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

    const error = new Error(message || `Request failed with status ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function createSellerProduct(productPayload, imageFile = null) {
  const token = getAuthToken();
  if (!token) {
    throw new Error('Authentication JWT is missing. Please log in as a Seller first.');
  }

  const dtoPayload = toBackendProductPayload(productPayload);
  const formData = new FormData();
  formData.append(
    'product',
    new Blob([JSON.stringify(dtoPayload)], { type: 'application/json' })
  );
  if (imageFile) {
    formData.append('image', imageFile);
  }

  const res = await fetch(SELLER_PRODUCTS_URL, {
    method: 'POST',
    headers: buildHeaders(),
    credentials: 'include',
    body: formData,
  });
  const data = await parseResponse(res);
  return fromBackendProduct(data);
}

export async function fetchSellerProducts() {
  const res = await fetch(SELLER_PRODUCTS_URL, {
    method: 'GET',
    headers: buildHeaders({ Accept: 'application/json' }),
    credentials: 'include',
  });
  const data = await parseResponse(res);
  const list = Array.isArray(data)
    ? data
    : data && Array.isArray(data.content)
    ? data.content
    : data && Array.isArray(data.data)
    ? data.data
    : [];
  return list.map(fromBackendProduct);
}

export async function updateSellerProduct(id, updates) {
  const dtoPayload = toBackendProductPayload(updates);
  const res = await fetch(`${SELLER_PRODUCTS_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(dtoPayload),
  });
  const data = await parseResponse(res);
  return fromBackendProduct(data);
}

export async function deleteSellerProduct(id) {
  const res = await fetch(`${SELLER_PRODUCTS_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildHeaders(),
    credentials: 'include',
  });
  return parseResponse(res);
}

export async function fetchStoreProducts() {
  const res = await fetch(STORE_PRODUCTS_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  const data = await parseResponse(res);
  const list = Array.isArray(data)
    ? data
    : data && Array.isArray(data.content)
    ? data.content
    : data && Array.isArray(data.data)
    ? data.data
    : [];
  return list.map(fromBackendProduct);
}
