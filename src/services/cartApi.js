import { getAuthToken } from './authApi';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const CART_ITEMS_URL = `${API_BASE}/api/cart/items`;
const CHECKOUT_URL = `${API_BASE}/api/checkout`;

function buildHeaders(extra = {}) {
  const headers = { ...extra };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseCartResponse(res) {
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
      const error = new Error('Please sign in to add items to your cart.');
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
      } else {
        message = data.message || data.detail || data.error || '';
      }
    } else if (typeof data === 'string') {
      message = data;
    }

    const error = new Error(message || `Cart request failed with status ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function addCartItem(productId, quantity = 1) {
  const token = getAuthToken();
  if (!token) {
    const error = new Error('Please sign in to add items to your cart.');
    error.status = 401;
    throw error;
  }

  const payload = {
    productId,
    quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
  };

  const res = await fetch(CART_ITEMS_URL, {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  return parseCartResponse(res);
}

export async function checkoutCart(addressId) {
  const token = getAuthToken();
  if (!token) {
    const error = new Error('Please sign in to place your order.');
    error.status = 401;
    throw error;
  }

  if (!addressId) {
    throw new Error('Please select a delivery address before checkout.');
  }

  const res = await fetch(CHECKOUT_URL, {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ addressId }),
  });

  return parseCartResponse(res);
}
