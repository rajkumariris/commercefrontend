import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { addCartItem } from '../services/cartApi';

const CART_STORAGE_KEY = 'amazora_cart_v1';
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const addToCart = async (product, quantity = 1) => {
    if (!product) return;
    const maxStock = Math.max(0, Number(product.stock ?? product.stockQuantity ?? 99));
    if (maxStock === 0) return;

    const safeQty = Math.max(1, Math.min(maxStock, Math.floor(Number(quantity) || 1)));
    const response = await addCartItem(product.id, safeQty);

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(maxStock, item.quantity + safeQty) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          sku: product.sku,
          title: product.title || product.name,
          price: Number(product.price || 0),
          currency: product.currency || 'USD',
          imageUrl: product.imageUrl || '',
          maxStock,
          quantity: safeQty,
        },
      ];
    });

    return response;
  };

  const updateQuantity = (id, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(item.maxStock || 99, nextQty) }
          : item
      )
    );
  };

  const removeFromCart = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = {
    items,
    totalCount,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
