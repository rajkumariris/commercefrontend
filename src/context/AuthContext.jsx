import { createContext, useContext, useEffect, useState } from 'react';
import {
  AUTH_STORAGE_KEY,
  getStoredAuth,
  loginUser,
  normalizeToken,
  registerCustomer,
  registerSeller,
} from '../services/authApi';

const AuthContext = createContext(null);

function extractToken(data) {
  if (!data || typeof data !== 'object') return null;
  const raw =
    data.token ||
    data.accessToken ||
    data.jwt ||
    data.access_token ||
    data.idToken ||
    data.data?.token ||
    data.data?.accessToken ||
    data.data?.jwt ||
    null;
  return normalizeToken(raw);
}

function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function hasSellerClaim(value) {
  if (!value) return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasSellerClaim(item));
  }
  if (typeof value === 'object') {
    return hasSellerClaim(value.name || value.authority || value.role || value.roles);
  }
  const tokens = String(value).toUpperCase().split(/[\s,]+/);
  return tokens.includes('SELLER') || tokens.includes('ROLE_SELLER');
}

function detectSellerRole(data, token = null, fallbackFlag = false) {
  if (fallbackFlag) return true;

  if (data && typeof data === 'object') {
    const userObj = data.user && typeof data.user === 'object' ? data.user : data;
    if (userObj.isSeller === true || userObj.seller === true) return true;
    if (
      hasSellerClaim(userObj.role) ||
      hasSellerClaim(data.role) ||
      hasSellerClaim(userObj.roles) ||
      hasSellerClaim(data.roles)
    ) {
      return true;
    }
  }

  const claims = decodeJwtPayload(token);
  if (claims) {
    if (
      hasSellerClaim(claims.role) ||
      hasSellerClaim(claims.roles) ||
      hasSellerClaim(claims.authorities) ||
      hasSellerClaim(claims.scope) ||
      hasSellerClaim(claims.scp) ||
      hasSellerClaim(claims.realm_access?.roles)
    ) {
      return true;
    }
  }

  return false;
}

function extractUser(data, fallbackEmail = '', fallbackName = '') {
  const userObj = data?.user && typeof data.user === 'object' ? data.user : data || {};
  return {
    id: userObj.id || null,
    name: userObj.name || userObj.fullName || userObj.username || fallbackName || 'User',
    email: userObj.email || fallbackEmail || '',
    storeName: userObj.storeName || userObj.businessName || '',
    role: userObj.role || data?.role || '',
    roles: userObj.roles || data?.roles || [],
  };
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => getStoredAuth());

  useEffect(() => {
    try {
      if (authState) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (err) {
      console.error('Failed to persist auth state:', err);
    }
  }, [authState]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    const token = extractToken(data);
    const user = extractUser(data, credentials.email);
    const isSeller = detectSellerRole(data, token);
    const next = { token, user, isSeller };
    setAuthState(next);
    return next;
  };

  const register = async (signupData) => {
    const data = await registerCustomer(signupData);
    const displayName = signupData.fullName || signupData.name || '';
    let token = extractToken(data);

    // If /register does not return a JWT directly, auto-login so customer can opt for seller
    if (!token && signupData.email && signupData.password) {
      try {
        const loginData = await loginUser({
          email: signupData.email,
          password: signupData.password,
        });
        token = extractToken(loginData);
        const user = extractUser(loginData, signupData.email, displayName);
        const isSeller = detectSellerRole(loginData, token);
        const next = { token, user, isSeller };
        setAuthState(next);
        return next;
      } catch {
        // Fall back to register response if auto-login isn't needed or fails
      }
    }

    const user = extractUser(data, signupData.email, displayName);
    const isSeller = detectSellerRole(data, token);
    const next = { token, user, isSeller };
    setAuthState(next);
    return next;
  };

  const becomeSeller = async (sellerPayload) => {
    const data = await registerSeller(sellerPayload, authState?.token);
    const newToken = extractToken(data) || authState?.token || null;
    const updatedUser = {
      ...(authState?.user || {}),
      ...extractUser(data, authState?.user?.email, authState?.user?.name),
      storeName: sellerPayload.storeName || data?.storeName || authState?.user?.storeName || '',
    };
    const next = {
      token: newToken,
      user: updatedUser,
      isSeller: true,
    };
    setAuthState(next);
    return next;
  };

  const logout = () => {
    setAuthState(null);
  };

  const value = {
    user: authState?.user || null,
    token: authState?.token || null,
    isAuthenticated: Boolean(authState?.user),
    isSeller: Boolean(authState?.isSeller),
    login,
    register,
    becomeSeller,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
