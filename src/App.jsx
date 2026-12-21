import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { PincodeModal } from './components/PincodeModal';
import { AuthModal } from './components/AuthModal';
import { QuickViewModal } from './components/QuickViewModal';
import { FloatingActions } from './components/FloatingActions';
import { Toast } from './components/Toast';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PolicyPage } from './pages/PolicyPage';
const AdminOperations = lazy(() => import('./pages/AdminOperations').then(module => ({default:module.AdminOperations})));
const AdminPage = lazy(() => import('./pages/AdminPage').then(module => ({default:module.AdminPage})));
import { WishlistDrawer } from './components/WishlistDrawer';
import { StoreStatus } from './components/StoreStatus';
import { RecoveryPage } from './pages/RecoveryPage';
import { AccountPage } from './pages/AccountPage';
import { LoginPage } from './pages/LoginPage';
import { AdminLayout } from './components/AdminLayout';
import { RouteScroll } from './components/RouteScroll';
import { AuthLinkPage } from './pages/AuthLinkPage';
const BusinessLayout = () => {
  const location = useLocation();
  return (
    <ShopProvider>
      <div className="mn-store-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar /><StoreStatus /><WishlistDrawer /><CartDrawer /><PincodeModal /><AuthModal /><QuickViewModal /><Toast /><FloatingActions />
        <main key={location.pathname} className="mn-route-stage" style={{ flex: 1 }}><Outlet /></main><Footer />
      </div>
    </ShopProvider>
  );
};
export default function App() {
  return <Suspense fallback={<p className="auth-loading" role="status">Loading page...</p>}><RouteScroll /><Routes>
    <Route path="/auth-link" element={<AuthLinkPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/forgot-password" element={<RecoveryPage />} />
    <Route path="/reset-password" element={<RecoveryPage />} />
    <Route path="/register" element={<LoginPage />} />
    <Route path="/admin/login" element={<Navigate to="/login" replace />} />
    <Route element={<ProtectedRoute customerOnly allowGuest />}>
      <Route element={<BusinessLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/policy/:type" element={<PolicyPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<AccountPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>
      </Route>
    </Route>
    <Route element={<ProtectedRoute adminOnly />}>
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/operations" element={<AdminOperations />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense>;
}
