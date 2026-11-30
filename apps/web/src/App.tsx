import { Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { HomePage } from '@/pages/HomePage';
import { ProductsPage } from '@/pages/ProductsPage';
import { ProductDetailsPage } from '@/pages/ProductDetailsPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { AccountPage } from '@/pages/AccountPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { CommunityPage } from '@/pages/CommunityPage';
import { CreatePostPage } from '@/pages/CreatePostPage';
import { MyPostsPage } from '@/pages/MyPostsPage';
import { MessagesPage } from '@/pages/MessagesPage';
import { AdminLayout } from '@/pages/admin/AdminLayout';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminProducts } from '@/pages/admin/AdminProducts';
import { AdminCategories } from '@/pages/admin/AdminCategories';
import { AdminOrders } from '@/pages/admin/AdminOrders';
import { AdminPosts } from '@/pages/admin/AdminPosts';
import { AdminNotifications } from '@/pages/admin/AdminNotifications';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function App() {
  return <Routes>
    <Route element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="products" element={<ProductsPage />} />
      <Route path="products/:id" element={<ProductDetailsPage />} />
      <Route path="cart" element={<CartPage />} />
      <Route path="checkout" element={<CheckoutPage />} />
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="community" element={<CommunityPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="account" element={<AccountPage />} />
        <Route path="account/orders" element={<OrdersPage />} />
        <Route path="account/posts" element={<MyPostsPage />} />
        <Route path="account/messages" element={<MessagesPage />} />
        <Route path="account/messages/:id" element={<MessagesPage />} />
        <Route path="community/new" element={<CreatePostPage />} />
      </Route>
      <Route element={<ProtectedRoute admin />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="posts" element={<AdminPosts />} />
          <Route path="notifications" element={<AdminNotifications />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>;
}
