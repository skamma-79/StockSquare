
import { Navigate, Route, Routes } from 'react-router-dom';

import useAuth from '../hooks/useAuth';
import ProtectedRoute from './ProtectedRoute';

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

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/products"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Products />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/staff"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <StaffManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AllOrders />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff/products"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <BrowseProducts />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff/create-order"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <CreateOrder />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff/my-orders"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <MyOrders />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
