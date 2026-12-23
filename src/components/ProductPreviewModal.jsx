import { X, CheckCircle2, Truck, ShieldCheck, Package } from 'lucide-react';

export default function ProductPreviewModal({ product, onClose }) {
  if (!product) return null;

  const price = Number(product.price || 0);
  const mrp = Number(product.mrp || 0);
  const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Top Banner */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3.5">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#232F3E] px-2 py-0.5 text-[11px] font-bold uppercase text-white">
              Customer Listing Preview
            </span>
            <span className="text-xs text-slate-500">SKU: {product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          {/* Image */}
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="max-h-72 w-full rounded-lg object-contain"
              />
            ) : (
              <div className="flex h-64 flex-col items-center justify-center text-slate-400">
                <Package className="h-12 w-12 mb-2" />
                <span className="text-xs">No image provided</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="text-xs font-semibold uppercase tracking-wide text-sky-700">
              {product.brand || 'Generic Brand'} · {product.category}
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900 leading-snug">
              {product.title}
            </h2>

            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                Condition: {product.condition}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-semibold ${
                  product.fulfillment === 'FBA'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {product.fulfillment === 'FBA' ? 'Prime / FBA Eligible' : 'Merchant Fulfilled'}
              </span>
            </div>

            <div className="mt-4 border-y border-slate-100 py-3">
              <div className="flex items-baseline gap-2.5">
                {discount > 0 && (
                  <span className="text-lg font-medium text-rose-600">-{discount}%</span>
                )}
                <span className="text-2xl font-bold text-slate-900">
                  ${price.toFixed(2)}
                </span>
              </div>
              {mrp > price && (
                <div className="mt-0.5 text-xs text-slate-500">
                  List Price: <span className="line-through">${mrp.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Stock status */}
            <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
              {Number(product.stock) > 0 ? (
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-rose-600">Currently Out of Stock</span>
              )}
            </div>

            {product.bullets && product.bullets.filter(Boolean).length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  About this item
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
                  {product.bullets.filter(Boolean).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            )}

            {product.description && (
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {product.description}
              </p>
            )}

            <div className="mt-5 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Truck className="h-3.5 w-3.5 text-slate-400" />
                Fast Delivery
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                Secure Transaction
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
