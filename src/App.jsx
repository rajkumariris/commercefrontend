import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import SellerLayout from './components/SellerLayout';
import SellerOverview from './pages/SellerOverview';
import InventoryList from './pages/InventoryList';
import CreateProduct from './pages/CreateProduct';
import StorefrontPage from './pages/StorefrontPage';
import AddressesPage from './pages/AddressesPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import BecomeSellerPage from './pages/BecomeSellerPage';

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

function RequireSeller({ children }) {
  const { isAuthenticated, isSeller } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (!isSeller) {
    return <Navigate to="/become-seller" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ProductProvider>
        <CartProvider>
          <BrowserRouter>
            <div className="min-h-screen bg-slate-100 text-slate-900">
              <Navbar />
              <CartDrawer />
              <Routes>
                <Route path="/" element={<Navigate to="/store" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route
                  path="/become-seller"
                  element={
                    <RequireAuth>
                      <BecomeSellerPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/seller"
                  element={
                    <RequireSeller>
                      <SellerLayout />
                    </RequireSeller>
                  }
                >
                  <Route index element={<SellerOverview />} />
                  <Route path="inventory" element={<InventoryList />} />
                  <Route path="create" element={<CreateProduct />} />
                  <Route path="edit/:id" element={<CreateProduct />} />
                </Route>
                <Route path="/store" element={<StorefrontPage />} />
                <Route
                  path="/addresses"
                  element={
                    <RequireAuth>
                      <AddressesPage />
                    </RequireAuth>
                  }
                />
                <Route path="*" element={<Navigate to="/store" replace />} />
              </Routes>
            </div>
          </BrowserRouter>
        </CartProvider>
      </ProductProvider>
    </AuthProvider>
  );
}
