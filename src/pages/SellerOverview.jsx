import { Link } from 'react-router-dom';
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  PlusCircle,
  ArrowRight,
  Boxes,
} from 'lucide-react';
import { useProducts } from '../context/ProductContext';

export default function SellerOverview() {
  const { products, stats } = useProducts();

  const recentProducts = products.slice(0, 5);

  const cards = [
    {
      label: 'Total Listings',
      value: stats.total,
      sub: 'All SKUs in catalog',
      icon: Package,
      color: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Active Products',
      value: stats.active,
      sub: 'Visible to customers',
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Stock Alerts',
      value: stats.outOfStock + stats.lowStock,
      sub: `${stats.outOfStock} out · ${stats.lowStock} low (≤5)`,
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Inventory Value',
      value: `$${stats.inventoryValue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: 'Price × available units',
      icon: DollarSign,
      color: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Seller Central Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create products, manage stock levels, and publish listings to your storefront.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/seller/inventory"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Boxes className="h-4 w-4" />
            Manage Inventory
          </Link>
          <Link
            to="/seller/create"
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF9900] px-4 py-2.5 text-sm font-bold text-[#131921] shadow-xs transition hover:bg-[#f3a847]"
          >
            <PlusCircle className="h-4 w-4" />
            Create Product
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <span className={`rounded-lg p-2 ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-slate-900">{card.value}</div>
              <div className="mt-1 text-xs text-slate-500">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Recent Listings */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Product Listings</h2>
            <p className="text-xs text-slate-500">Latest items added or updated in your catalog</p>
          </div>
          <Link
            to="/seller/inventory"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900"
          >
            View all listings
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentProducts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-500">No products in your catalog yet.</p>
            <Link
              to="/seller/create"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#FF9900] px-4 py-2 text-xs font-bold text-[#131921]"
            >
              <PlusCircle className="h-4 w-4" />
              Create your first product
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentProducts.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 px-6 py-3.5 sm:flex-row sm:items-center hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-50"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                      <Package className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <Link
                      to={`/seller/edit/${item.id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-sky-700"
                    >
                      {item.title}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono text-[11px]">{item.sku}</span>
                      <span>·</span>
                      <span>{item.category}</span>
                      <span>·</span>
                      <span>{item.fulfillment}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-900">
                      ${Number(item.price).toFixed(2)}
                    </div>
                    <div
                      className={`text-xs font-medium ${
                        Number(item.stock) === 0
                          ? 'text-rose-600'
                          : Number(item.stock) <= 5
                          ? 'text-amber-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {item.stock} in stock
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
