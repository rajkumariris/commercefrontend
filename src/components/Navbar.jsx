import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  PackagePlus,
  Store,
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  MapPin,
  UserCircle,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isSeller, logout } = useAuth();
  const { totalCount, setIsCartOpen } = useCart();

  const isStorefront = location.pathname.startsWith('/store');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#131921] text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-4">
          <Link to={isSeller ? '/seller' : '/store'} className="flex items-baseline gap-1.5">
            <span className="text-xl font-extrabold tracking-tight text-white">
              amazora
            </span>
            <span className="rounded bg-[#FF9900] px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#131921]">
              {isSeller ? 'seller central' : 'marketplace'}
            </span>
          </Link>
        </div>

        {/* Mode Switcher */}
        <div className="hidden md:flex items-center rounded-lg bg-[#232F3E] p-1 border border-slate-700">
          <Link
            to={isSeller ? '/seller' : '/become-seller'}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              !isStorefront && !location.pathname.startsWith('/login') && !location.pathname.startsWith('/signup')
                ? 'bg-[#FF9900] text-[#131921] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            {isSeller ? 'Seller Dashboard' : 'Become a Seller'}
          </Link>
          <Link
            to="/store"
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              isStorefront
                ? 'bg-[#FF9900] text-[#131921] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Customer Storefront
          </Link>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#232F3E] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:border-[#FF9900]"
            aria-label="Open shopping cart"
          >
            <ShoppingCart className="h-4 w-4 text-[#FF9900]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="rounded-full bg-[#FF9900] px-1.5 py-0.2 text-[11px] font-extrabold text-[#131921]">
              {totalCount}
            </span>
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/addresses"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#232F3E]"
                title="Saved delivery addresses"
              >
                <MapPin className="h-3.5 w-3.5 text-[#FF9900]" />
                <span className="hidden lg:inline">Addresses</span>
              </Link>

              {isSeller ? (
                <Link
                  to="/seller/create"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#FF9900] px-3 py-1.5 text-xs font-bold text-[#131921] transition hover:bg-[#f3a847]"
                >
                  <PackagePlus className="h-4 w-4" />
                  <span className="hidden sm:inline">Add Product</span>
                </Link>
              ) : (
                <Link
                  to="/become-seller"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#FF9900] px-3 py-1.5 text-xs font-bold text-[#131921] transition hover:bg-[#f3a847]"
                >
                  <Store className="h-4 w-4" />
                  <span className="hidden sm:inline">Register as Seller</span>
                </Link>
              )}

              <div className="hidden sm:flex items-center gap-2 border-l border-slate-700 pl-3 text-xs">
                <UserCircle className="h-6 w-6 text-slate-300" />
                <div className="leading-tight">
                  <div className="font-semibold text-white max-w-28 truncate">
                    {user?.name || user?.email}
                  </div>
                  <div className="text-[10px] text-amber-300 font-medium">
                    {isSeller ? 'Seller Account' : 'Customer Account'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-md border border-slate-600 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#232F3E]"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#232F3E]"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#FF9900] px-3 py-1.5 text-xs font-bold text-[#131921] hover:bg-[#f3a847]"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
