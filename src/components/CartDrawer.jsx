import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Package,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { fetchAddresses } from '../services/addressApi';
import { checkoutCart } from '../services/cartApi';
import { formatPrice } from '../utils/currency';

export default function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { isAuthenticated } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  useEffect(() => {
    if (!isCartOpen || !isAuthenticated || items.length === 0) return;
    let cancelled = false;
    setLoadingAddresses(true);
    fetchAddresses()
      .then((list) => {
        if (cancelled) return;
        setAddresses(list);
        const def = list.find((a) => a.defaultAddress || a.isDefault || a.default) || list[0];
        if (def?.id) setSelectedAddressId(def.id);
      })
      .catch(() => {
        // Ignore silently in drawer; user can still manage on /addresses
      })
      .finally(() => {
        if (!cancelled) setLoadingAddresses(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isCartOpen, isAuthenticated, items.length]);

  if (!isCartOpen) return null;

  const primaryCurrency = items[0]?.currency || 'USD';

  const handleCheckout = async () => {
    setCheckoutError('');
    if (!isAuthenticated) {
      setCheckoutError('Please sign in to complete your checkout.');
      return;
    }
    if (!selectedAddressId) {
      setCheckoutError('Please select or add a delivery address before checkout.');
      return;
    }

    setIsCheckingOut(true);
    try {
      const result = await checkoutCart(selectedAddressId);
      setOrderConfirmation(result || { status: 'CONFIRMED' });
      clearCart();
    } catch (err) {
      setCheckoutError(err.message || 'Checkout failed. Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleClose = () => {
    setOrderConfirmation(null);
    setCheckoutError('');
    setIsCartOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#131921] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-[#FF9900]" />
            <h2 className="text-base font-bold">Shopping Cart ({totalCount})</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1 text-slate-300 hover:bg-[#232F3E] hover:text-white"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5">
          {orderConfirmation ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-3">
              <CheckCircle2 className="h-14 w-14 text-emerald-600 mb-3" />
              <h3 className="text-lg font-extrabold text-slate-900">
                Order Placed Successfully!
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Thank you for shopping with Amazora. Your order has been confirmed.
              </p>
              {(orderConfirmation.id || orderConfirmation.orderId) && (
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                  Order ID:{' '}
                  <span className="font-mono font-bold">
                    {orderConfirmation.orderId || orderConfirmation.id}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="mt-5 rounded-lg bg-[#FF9900] px-5 py-2.5 text-xs font-bold text-[#131921] hover:bg-[#f3a847]"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingCart className="h-12 w-12 text-slate-300 mb-3" />
              <p className="text-sm font-semibold text-slate-700">Your Amazora Cart is empty</p>
              <p className="mt-1 text-xs text-slate-500">
                Browse the store and add products to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-xl border border-slate-200 p-3"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-16 w-16 shrink-0 rounded-lg border border-slate-100 object-contain bg-slate-50 p-1"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-300">
                      <Package className="h-6 w-6" />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col min-w-0">
                    <h3 className="line-clamp-2 text-xs font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <div className="mt-1 text-sm font-extrabold text-slate-900">
                      {formatPrice(item.price, item.currency)}
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-slate-600 hover:bg-slate-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && !orderConfirmation && (
          <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3">
            {checkoutError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{checkoutError}</span>
              </div>
            )}

            {/* Delivery Address Selector */}
            {isAuthenticated && (
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <MapPin className="h-3.5 w-3.5 text-[#FF9900]" />
                    Deliver to
                  </span>
                  <Link
                    to="/addresses"
                    onClick={() => setIsCartOpen(false)}
                    className="font-semibold text-sky-700 hover:underline"
                  >
                    {addresses.length > 0 ? 'Manage' : '+ Add Address'}
                  </Link>
                </div>
                {loadingAddresses ? (
                  <p className="text-[11px] text-slate-400">Loading saved addresses...</p>
                ) : addresses.length > 0 ? (
                  <select
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none"
                  >
                    {addresses.map((a, i) => (
                      <option key={a.id || i} value={a.id || i}>
                        {a.fullName} — {a.line1 || a.addressLine1 || a.streetAddress}, {a.city}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    No saved address yet. Add one before checkout.
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">
                Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'}):
              </span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatPrice(subtotal, primaryCurrency)}
              </span>
            </div>

            {!isAuthenticated ? (
              <Link
                to="/login"
                state={{ from: '/store' }}
                onClick={handleClose}
                className="block w-full rounded-lg bg-[#FFD814] py-2.5 text-center text-sm font-bold text-[#0F1111] shadow-xs transition hover:bg-[#F7CA00]"
              >
                Sign In to Checkout
              </Link>
            ) : (
              <button
                type="button"
                disabled={isCheckingOut}
                onClick={handleCheckout}
                className="w-full rounded-lg bg-[#FFD814] py-2.5 text-sm font-bold text-[#0F1111] shadow-xs transition hover:bg-[#F7CA00] disabled:opacity-60"
              >
                {isCheckingOut ? 'Placing Order...' : 'Proceed to Checkout'}
              </button>
            )}

            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Secure Amazora Checkout
              </span>
              <button
                type="button"
                onClick={clearCart}
                className="font-medium text-slate-500 hover:text-rose-600"
              >
                Clear cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
