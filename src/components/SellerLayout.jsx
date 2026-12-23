import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Boxes,
  PlusCircle,
  Store,
  RotateCcw,
} from 'lucide-react';
import { useProducts } from '../context/ProductContext';

const navItems = [
  { to: '/seller', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/seller/inventory', label: 'Manage Inventory', icon: Boxes },
  { to: '/seller/create', label: 'Add a Product', icon: PlusCircle },
];

export default function SellerLayout() {
  const { stats, resetCatalog } = useProducts();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 lg:w-60">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
          <div className="mb-2 px-3 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Catalog & Listings
          </div>
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#232F3E] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.to === '/seller/inventory' && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {stats.total}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Next Phase
            </div>
            <NavLink
              to="/store"
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-amber-50 hover:text-amber-900"
            >
              <span className="flex items-center gap-2.5">
                <Store className="h-4 w-4 text-[#FF9900]" />
                Customer View
              </span>
              <span className="text-[11px] font-semibold text-emerald-700">
                {stats.active} live
              </span>
            </NavLink>
          </div>

          <div className="mt-3 border-t border-slate-100 pt-3 px-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset catalog back to sample demo products?')) {
                  resetCatalog();
                }
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Catalog
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
