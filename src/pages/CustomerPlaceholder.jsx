import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, CheckCircle2, Package, Sparkles } from 'lucide-react';
import { useProducts } from '../context/ProductContext';

export default function CustomerPlaceholder() {
  const { activeStorefrontProducts } = useProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Phase Notice Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-[#FF9900] p-2 text-[#131921]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Customer Storefront — Next Phase Preview
            </h1>
            <p className="text-sm text-slate-700">
              This preview automatically reads your <strong>Active</strong> listings from the Seller Dashboard. Cart, checkout, and customer order flows will be built here next.
            </p>
          </div>
        </div>
        <Link
          to="/seller"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#131921] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#232F3E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Seller Dashboard
        </Link>
      </div>

      {/* Live Active Catalog Grid */}
      {activeStorefrontProducts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-700">No active products published yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Create or activate products in the Seller Dashboard to see them here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {activeStorefrontProducts.map((product) => (
            <div
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
            >
              <div className="flex h-48 items-center justify-center bg-slate-50 p-4">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="max-h-40 w-full object-contain"
                  />
                ) : (
                  <Package className="h-10 w-10 text-slate-300" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <span className="text-[11px] font-semibold uppercase text-sky-700">
                  {product.brand} · {product.category}
                </span>
                <h2 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900">
                  {product.title}
                </h2>
                <div className="mt-auto pt-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-slate-900">
                      ${Number(product.price).toFixed(2)}
                    </span>
                    {product.mrp && Number(product.mrp) > Number(product.price) && (
                      <span className="text-xs text-slate-400 line-through">
                        ${Number(product.mrp).toFixed(2)}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    {Number(product.stock) > 0 ? (
                      <span className="flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        In Stock
                      </span>
                    ) : (
                      <span className="font-medium text-rose-600">Out of Stock</span>
                    )}
                    {product.fulfillment === 'FBA' && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        Prime
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled
                    className="mt-3 w-full cursor-not-allowed rounded-lg bg-amber-200/70 py-2 text-xs font-bold text-slate-600"
                    title="Cart & Checkout coming in Customer Dashboard phase"
                  >
                    Buy Flow Coming Next
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
