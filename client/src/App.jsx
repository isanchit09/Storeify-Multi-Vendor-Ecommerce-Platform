import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { PublicLayout } from './components/layout/PublicLayout';
import { AccountLayout } from './pages/account/AccountLayout';
import { OrderDetailPage } from './pages/account/OrderDetailPage';
import { OrdersPage } from './pages/account/OrdersPage';
import { ProfilePage } from './pages/account/ProfilePage';
import { AdminDashboardPage } from './pages/admin/DashboardPage';
import { AdminOrdersPage } from './pages/admin/OrdersPage';
import { AdminProductsPage } from './pages/admin/ProductsPage';
import { AdminStoresPage } from './pages/admin/StoresPage';
import { AdminUsersPage } from './pages/admin/UsersPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { MerchantDashboardPage } from './pages/merchant/DashboardPage';
import { MerchantOrderDetailPage } from './pages/merchant/OrderDetailPage';
import { MerchantOrdersPage } from './pages/merchant/OrdersPage';
import { ProductFormPage } from './pages/merchant/ProductFormPage';
import { MerchantProductsPage } from './pages/merchant/ProductsPage';
import { StoreSettingsPage } from './pages/merchant/StoreSettingsPage';
import { CartPage } from './pages/public/CartPage';
import { CheckoutPage } from './pages/public/CheckoutPage';
import { HomePage } from './pages/public/HomePage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { ProductPage } from './pages/public/ProductPage';
import { ProductsPage } from './pages/public/ProductsPage';
import { StorePage } from './pages/public/StorePage';
import { StoresPage } from './pages/public/StoresPage';
import { UnauthorizedPage } from './pages/public/UnauthorizedPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/stores/:slug" element={<StorePage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute roles={['customer']} />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/account" element={<AccountLayout />}>
              <Route index element={<Navigate to="profile" replace />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route element={<ProtectedRoute roles={['customer']} />}>
                <Route path="orders" element={<OrdersPage />} />
                <Route path="orders/:id" element={<OrderDetailPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['merchant']} />}>
          <Route path="/merchant" element={<DashboardLayout />}>
            <Route index element={<MerchantDashboardPage />} />
            <Route path="products" element={<MerchantProductsPage />} />
            <Route path="products/new" element={<ProductFormPage />} />
            <Route path="products/:id/edit" element={<ProductFormPage />} />
            <Route path="orders" element={<MerchantOrdersPage />} />
            <Route path="orders/:id" element={<MerchantOrderDetailPage />} />
            <Route path="store" element={<StoreSettingsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="stores" element={<AdminStoresPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
