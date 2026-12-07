
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import useAuth from '../../hooks/useAuth';

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSearch = (term) => {
    const productsPath =
      user?.role === 'admin' ? '/admin/products' : '/staff/products';

    if (location.pathname === productsPath) {
      window.dispatchEvent(
        new CustomEvent('stocksquare:product-search', { detail: term })
      );
      return;
    }

    const params = new URLSearchParams();
    if (term) params.set('search', term);

    navigate({
      pathname: productsPath,
      search: params.toString() ? `?${params.toString()}` : '',
    });
  };

  return (
    <div className="min-h-screen bg-[#17262E] text-white">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          onSearch={handleSearch}
        />

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
