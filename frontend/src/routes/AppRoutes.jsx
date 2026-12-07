
import { Navigate, Route, Routes } from 'react-router-dom';

import useAuth from '../hooks/useAuth';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../components/layout/DashboardLayout';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import NotFound from '../pages/NotFound';

import AdminDashboard from '../pages/admin/AdminDashboard';
import Products from '../pages/admin/Products';
import StaffManagement from '../pages/admin/StaffManagement';
import AllOrders from '../pages/admin/AllOrders';

import StaffDashboard from '../pages/staff/StaffDashboard';
import BrowseProducts from '../pages/staff/BrowseProducts';
import CreateOrder from '../pages/staff/CreateOrder';
import MyOrders from '../pages/staff/MyOrders';

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={user.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard'}
      replace
    />
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<Products />} />
        <Route path="/admin/staff" element={<StaffManagement />} />
        <Route path="/admin/orders" element={<AllOrders />} />
      </Route>

      {/* Staff routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/staff/dashboard" element={<StaffDashboard />} />
        <Route path="/staff/products" element={<BrowseProducts />} />
        <Route path="/staff/create-order" element={<CreateOrder />} />
        <Route path="/staff/my-orders" element={<MyOrders />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
