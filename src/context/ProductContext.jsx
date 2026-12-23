import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/mockProducts';
import {
  createSellerProduct,
  deleteSellerProduct,
  fetchSellerProducts,
  fromBackendProduct,
  updateSellerProduct,
} from '../services/productApi';

const STORAGE_KEY = 'amazora_products_v1';

const ProductContext = createContext(null);

function loadInitialProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map(fromBackendProduct);
      }
    }
  } catch (err) {
    console.error('Failed to read products from localStorage:', err);
  }
  return INITIAL_PRODUCTS;
}

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(loadInitialProducts);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function syncFromBackend() {
      setIsLoading(true);
      try {
        const remoteProducts = await fetchSellerProducts();
        if (!cancelled && Array.isArray(remoteProducts)) {
          setProducts(remoteProducts);
        }
      } catch (err) {
        // Keep local/demo catalog if GET /api/v1/seller/products is not ready yet
        console.warn('Could not fetch products from backend, using local cache:', err.message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    syncFromBackend();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (err) {
      console.error('Failed to save products to localStorage:', err);
    }
  }, [products]);

  const addProduct = async (productData, imageFile = null) => {
    const created = await createSellerProduct(productData, imageFile);
    const now = new Date().toISOString();
    const normalized = {
      ...productData,
      ...(created && typeof created === 'object' ? created : {}),
      id: (created && created.id) || `prod-${Date.now()}`,
      createdAt: (created && created.createdAt) || now,
      updatedAt: (created && created.updatedAt) || now,
    };
    setProducts((prev) => [normalized, ...prev]);
    return normalized;
  };

  const updateProduct = async (id, updates) => {
    const now = new Date().toISOString();
    try {
      await updateSellerProduct(id, updates);
    } catch (err) {
      console.warn('Backend update failed, updating local state:', err.message);
    }
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates, updatedAt: now } : item))
    );
  };

  const deleteProduct = async (id) => {
    try {
      await deleteSellerProduct(id);
    } catch (err) {
      console.warn('Backend delete failed, removing from local state:', err.message);
    }
    setProducts((prev) => prev.filter((item) => item.id !== id));
  };

  const duplicateProduct = async (id) => {
    const original = products.find((item) => item.id === id);
    if (!original) return null;
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = original;
    return addProduct({
      ...rest,
      sku: `${original.sku}-COPY`,
      title: `${original.title} (Copy)`,
      status: 'Draft',
    });
  };

  const toggleProductStatus = (id) => {
    const target = products.find((item) => item.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Draft' : 'Active';
    updateProduct(id, { ...target, status: nextStatus });
  };

  const updateStock = (id, nextStock) => {
    const target = products.find((item) => item.id === id);
    if (!target) return;
    const clamped = Math.max(0, Number(nextStock) || 0);
    updateProduct(id, { ...target, stock: clamped });
  };

  const resetCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
  };

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.status === 'Active').length;
    const outOfStock = products.filter((p) => Number(p.stock) === 0).length;
    const lowStock = products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 5).length;
    const inventoryValue = products.reduce(
      (sum, p) => sum + Number(p.price || 0) * Number(p.stock || 0),
      0
    );
    return { total, active, outOfStock, lowStock, inventoryValue };
  }, [products]);

  const activeStorefrontProducts = useMemo(
    () => products.filter((p) => p.status === 'Active'),
    [products]
  );

  const value = {
    products,
    activeStorefrontProducts,
    stats,
    isLoading,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    toggleProductStatus,
    updateStock,
    resetCatalog,
  };

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return ctx;
}
