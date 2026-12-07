import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../services/productService';
import { getMyOrders } from '../../services/orderService';

const currency = (value = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const dateFormat = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

const getList = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key];
    if (Array.isArray(response?.data?.[key])) return response.data[key];
  }

  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getError = (error) =>
  error?.message || 'Dashboard data load nahi ho paya.';

export default function StaffDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const [productResponse, orderResponse] = await Promise.all([
          getProducts({ page: 1, limit: 100 }),
          getMyOrders({ page: 1, limit: 5 }),
        ]);

        if (!active) return;

        setProducts(getList(productResponse, ['products']));
        setOrders(getList(orderResponse, ['orders']));
      } catch (err) {
        if (active) setError(getError(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const totalProducts = products.length;
  const availableProducts = products.filter(
    (product) => Number(product.stock) > 0
  ).length;
  const lowStockProducts = products.filter(
    (product) => Number(product.stock) > 0 && Number(product.stock) <= 5
  ).length;
  const totalSpent = orders.reduce(
    (sum, order) => sum + Number(order.totalAmount || 0),
    0
  );

  const stats = [
    {
      label: 'Products Available',
      value: loading ? '—' : availableProducts,
      detail: `${totalProducts} products loaded`,
      icon: '▦',
    },
    {
      label: 'Low Stock Items',
      value: loading ? '—' : lowStockProducts,
      detail: 'Stock quantity 5 or below',
      icon: '!',
    },
    {
      label: 'My Orders',
      value: loading ? '—' : orders.length,
      detail: 'Recent orders loaded',
      icon: '▤',
    },
    {
      label: 'Order Value',
      value: loading ? '—' : currency(totalSpent),
      detail: 'Based on loaded orders',
      icon: '₹',
    },
  ];

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#00DF72]">
            STAFF WORKSPACE
          </p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-[#AAB8BC]">
            Check product availability and manage your store orders.
          </p>
        </div>

        <Link
          to="/staff/products"
          className="inline-flex items-center justify-center rounded-lg bg-[#00DF72] px-5 py-3 text-sm font-semibold text-[#111E22] transition hover:bg-[#00c965]"
        >
          Browse Products <span className="ml-2">→</span>
        </Link>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#365563] bg-[#233A44] p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#AAB8BC]">{stat.label}</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00DF72]/10 font-bold text-[#00DF72]">
                {stat.icon}
              </span>
            </div>

            <p className="mt-5 break-words text-2xl font-bold text-white">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-[#82949A]">{stat.detail}</p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-[#365563] bg-[#233A44]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#365563] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-white">Recent Orders</h2>
            <p className="mt-1 text-sm text-[#AAB8BC]">
              Your latest order activity
            </p>
          </div>

          <Link
            to="/staff/my-orders"
            className="text-sm font-semibold text-[#00DF72] hover:underline"
          >
            View all orders →
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-[#AAB8BC]">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-medium text-white">No orders yet</p>
            <p className="mt-1 text-sm text-[#AAB8BC]">
              Your orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#1b3038] text-xs uppercase text-[#AAB8BC]">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#365563]">
                {orders.map((order) => (
                  <tr key={order._id} className="text-[#E8EFF0]">
                    <td className="px-5 py-4 font-medium">
                      #{String(order._id || '').slice(-7).toUpperCase()}
                    </td>
                    <td className="px-5 py-4 text-[#AAB8BC]">
                      {dateFormat(order.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      {order.items?.length || 0}
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      {currency(order.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#00DF72]/10 px-3 py-1 text-xs font-medium capitalize text-[#00DF72]">
                        {order.status || 'Placed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-[#365563] bg-[#233A44] p-5">
        <h2 className="text-lg font-semibold text-white">Quick Actions</h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            to="/staff/products"
            className="rounded-lg border border-[#365563] p-4 transition hover:border-[#00DF72]"
          >
            <p className="font-semibold text-white">Browse Products →</p>
            <p className="mt-1 text-sm text-[#AAB8BC]">
              Search products and check stock availability.
            </p>
          </Link>

          <Link
            to="/staff/my-orders"
            className="rounded-lg border border-[#365563] p-4 transition hover:border-[#00DF72]"
          >
            <p className="font-semibold text-white">My Order History →</p>
            <p className="mt-1 text-sm text-[#AAB8BC]">
              Review your previous orders and totals.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}