import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getMyOrders } from '../../services/orderService';

const currency = (value = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.orders)) return response.orders;
  if (Array.isArray(response?.data?.orders)) return response.data.orders;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

export default function MyOrders() {
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice] = useState(location.state?.message || '');

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await getMyOrders({
          page: 1,
          limit: 100,
        });

        if (active) setOrders(getList(response));
      } catch (err) {
        if (active) {
          setError(err?.message || 'Order history load nahi ho payi.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  const totalValue = orders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#00DF72]">
            ORDER MANAGEMENT
          </p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Orders
          </h1>
          <p className="mt-2 text-sm text-[#AAB8BC]">
            View your order history and purchase totals.
          </p>
        </div>

        <Link
          to="/staff/create-order"
          className="rounded-lg bg-[#00DF72] px-5 py-3 text-center text-sm font-semibold text-[#111E22] hover:bg-[#00c965]"
        >
          + Create Order
        </Link>
      </section>

      {notice && (
        <div className="rounded-xl border border-[#00DF72]/30 bg-[#00DF72]/10 p-4 text-sm text-[#00DF72]">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#365563] bg-[#233A44] p-5">
          <p className="text-sm text-[#AAB8BC]">Total Orders</p>
          <p className="mt-3 text-3xl font-bold text-white">
            {loading ? '—' : orders.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#365563] bg-[#233A44] p-5">
          <p className="text-sm text-[#AAB8BC]">Total Order Value</p>
          <p className="mt-3 text-3xl font-bold text-[#00DF72]">
            {loading ? '—' : currency(totalValue)}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#365563] bg-[#233A44]">
        <div className="border-b border-[#365563] p-5">
          <h2 className="font-semibold text-white">Order History</h2>
          <p className="mt-1 text-sm text-[#AAB8BC]">
            Your previously placed orders
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#AAB8BC]">
            Loading order history...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-semibold text-white">No orders found</p>
            <p className="mt-2 text-sm text-[#AAB8BC]">
              Place your first order to see it here.
            </p>
            <Link
              to="/staff/products"
              className="mt-4 inline-block text-sm font-semibold text-[#00DF72] hover:underline"
            >
              Browse Products →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#1b3038] text-xs uppercase text-[#AAB8BC]">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Products</th>
                  <th className="px-5 py-4">Total Items</th>
                  <th className="px-5 py-4">Total Amount</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#365563]">
                {orders.map((order) => {
                  const itemCount = (order.items || []).reduce(
                    (sum, item) => sum + Number(item.quantity || 0),
                    0
                  );

                  return (
                    <tr key={order._id} className="text-[#E8EFF0]">
                      <td className="px-5 py-4 font-semibold">
                        #{String(order._id || '').slice(-7).toUpperCase()}
                      </td>
                      <td className="px-5 py-4 text-[#AAB8BC]">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        {order.items?.length || 0} product(s)
                      </td>
                      <td className="px-5 py-4">{itemCount}</td>
                      <td className="px-5 py-4 font-semibold">
                        {currency(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[#00DF72]/10 px-3 py-1 text-xs font-medium capitalize text-[#00DF72]">
                          {order.status || 'Placed'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}