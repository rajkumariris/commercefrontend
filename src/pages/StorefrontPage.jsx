import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  CheckCircle2,
  Package,
  RefreshCw,
  AlertCircle,
  Truck,
  Check,
} from 'lucide-react';
import { fetchStoreProducts } from '../services/productApi';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/currency';
import ProductPreviewModal from '../components/ProductPreviewModal';

export default function StorefrontPage() {
  const { addToCart, setIsCartOpen } = useCart();

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [addingProductId, setAddingProductId] = useState(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [cartError, setCartError] = useState('');
  const [cartAuthRequired, setCartAuthRequired] = useState(false);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchStoreProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err.message || 'Unable to load products from /api/v1/store/products.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean))
    );
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) {
          return false;
        }
        if (q) {
          const matches =
            (p.title || p.name || '').toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q) ||
            (p.category || '').toLowerCase().includes(q) ||
            (p.sku || '').toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
        if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
        return 0;
      });
  }, [products, search, selectedCategory, sortBy]);

  const handleAddToCart = async (product) => {
    setCartError('');
    setCartAuthRequired(false);
    setAddingProductId(product.id);
    try {
      await addToCart(product, 1);
      setRecentlyAddedId(product.id);
      setTimeout(() => {
        setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
      }, 1400);
    } catch (err) {
      setCartError(err.message || 'Could not add item to cart.');
      if (err.status === 401) {
        setCartAuthRequired(true);
      }
    } finally {
      setAddingProductId(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100">
      {/* Sub-header Search & Category Bar */}
      <div className="bg-[#232F3E] text-white border-t border-slate-700">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Amazora store for electronics, home, fashion..."
                className="w-full rounded-lg bg-white py-2.5 pl-4 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF9900]"
              />
              <Search className="absolute right-3.5 top-2.5 h-5 w-5 text-slate-500" />
            </div>

            {/* Sort & Refresh */}
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg bg-[#131921] border border-slate-600 px-3 py-2 text-xs font-medium text-white focus:border-[#FF9900] focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>

              <button
                type="button"
                onClick={loadProducts}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-[#131921] px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                title="Refresh store catalog"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-[#FF9900] text-[#131921]'
                    : 'bg-[#131921]/70 text-slate-200 hover:bg-[#131921]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Storefront Content */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#131921] via-[#232F3E] to-[#37475A] p-6 sm:p-8 text-white shadow-sm">
          <div className="max-w-2xl">
            <span className="inline-block rounded bg-[#FF9900] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#131921]">
              Amazora Marketplace
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Discover Everyday Essentials & Top Deals
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Browse verified listings directly from Amazora sellers with fast delivery and live stock availability.
            </p>
          </div>
        </div>

        {/* Cart Error Alert */}
        {cartError && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
              <span>{cartError}</span>
            </div>
            <div className="flex items-center gap-2">
              {cartAuthRequired && (
                <Link
                  to="/login"
                  state={{ from: '/store' }}
                  className="shrink-0 rounded-lg bg-[#131921] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#232F3E]"
                >
                  Sign In
                </Link>
              )}
              <button
                type="button"
                onClick={() => setCartError('')}
                className="shrink-0 rounded-lg border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadProducts}
              className="shrink-0 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Results Count */}
        {!isLoading && !error && (
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </span>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="font-semibold text-sky-700 hover:underline"
            >
              View Shopping Cart
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-xl border border-slate-200 bg-white p-4 space-y-3"
              >
                <div className="h-44 rounded-lg bg-slate-200" />
                <div className="h-3 w-1/3 rounded bg-slate-200" />
                <div className="h-4 w-5/6 rounded bg-slate-200" />
                <div className="h-6 w-1/2 rounded bg-slate-200" />
                <div className="h-9 rounded-lg bg-slate-200" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-14 text-center">
            <Package className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <h2 className="text-base font-bold text-slate-800">No products available</h2>
            <p className="mt-1 text-xs text-slate-500">
              {search || selectedCategory !== 'All'
                ? 'Try clearing your search or selecting another category.'
                : 'No products are currently published in the store.'}
            </p>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const stockNum = Number(product.stock ?? product.stockQuantity ?? 0);
              const inStock = stockNum > 0;
              const isAdded = recentlyAddedId === product.id;

              return (
                <div
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
                >
                  {/* Image */}
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="flex h-52 w-full items-center justify-center bg-slate-50 p-4 text-left"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.title || product.name}
                        className="max-h-44 w-full object-contain transition duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-slate-300">
                        <Package className="h-12 w-12 mb-1" />
                        <span className="text-[11px]">No image</span>
                      </div>
                    )}
                  </button>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-sky-700">
                      <span className="truncate">{product.category || 'General'}</span>
                      {product.fulfillment === 'FBA' && (
                        <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          Prime
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="mt-1 text-left line-clamp-2 text-sm font-bold text-slate-900 hover:text-sky-700"
                    >
                      {product.title || product.name}
                    </button>

                    {product.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-auto pt-3 space-y-2.5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-slate-900">
                          {formatPrice(product.price, product.currency)}
                        </span>
                        {product.mrp && Number(product.mrp) > Number(product.price) && (
                          <span className="text-xs text-slate-400 line-through">
                            {formatPrice(product.mrp, product.currency)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        {inStock ? (
                          <span className="flex items-center gap-1 font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {stockNum <= 5 ? `Only ${stockNum} left` : 'In Stock'}
                          </span>
                        ) : (
                          <span className="font-semibold text-rose-600">Out of Stock</span>
                        )}
                        <span className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Truck className="h-3 w-3" />
                          Fast Delivery
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!inStock || addingProductId === product.id}
                        onClick={() => handleAddToCart(product)}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                          !inStock
                            ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                            : isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#FFD814] text-[#0F1111] hover:bg-[#F7CA00] disabled:opacity-60'
                        }`}
                      >
                        {addingProductId === product.id ? (
                          <>Adding...</>
                        ) : isAdded ? (
                          <>
                            <Check className="h-4 w-4" />
                            Added to Cart
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5" />
                            {inStock ? 'Add to Cart' : 'Unavailable'}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductPreviewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
