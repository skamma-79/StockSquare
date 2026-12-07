import { useCallback, useEffect, useState } from 'react';
import { getAllOrders } from '../../services/orderService';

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

export default function AllOrders() {
  const [orders, setOrders] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const limit = 10;

  const loadOrders = useCallback(() => {
    const params = { page, limit };

    if (from) params.from = from;
    if (to) params.to = to;

    return getAllOrders(params)
      .then((response) => {
        const list = getList(response);
        const source =
          response?.pagination ||
          response?.data?.pagination ||
          response;

        const total = Number(
          source?.total ?? source?.totalOrders ?? list.length
        );

        setOrders(list);
        setPagination({
          total,
          totalPages: Math.max(
            1,
            Number(source?.totalPages || Math.ceil(total / limit))
          ),
        });
      })
      .catch((err) => {
        setOrders([]);
        setError(err?.message || 'Orders load nahi ho paye.');
      })
      .finally(() => setLoading(false));
  }, [page, from, to]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const refreshOrders = () => {
    setLoading(true);
    setError('');
    loadOrders();
  };

  const handleFromChange = (event) => {
    const value = event.target.value;
    if (value !== from) {
      setLoading(true);
      setError('');
      setFrom(value);
    }
  };

  const handleToChange = (event) => {
    const value = event.target.value;
    if (value !== to) {
      setLoading(true);
      setError('');
      setTo(value);
    }
  };

  const totalRevenue = orders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  const applyFilters = (event) => {
    event.preventDefault();

    if (from && to && from > to) {
      setError('From date, To date se pehle honi chahiye.');
      return;
    }

    if (page !== 1) {
      setLoading(true);
      setError('');
      setPage(1);
    }
  };

  const clearFilters = () => {
    if (from || to || page !== 1) {
      setLoading(true);
      setError('');
    }
    setFrom('');
    setTo('');
    setPage(1);
  };

  return (
    <div className="space-y-7">
      <section>
        <p className="mb-2 text-sm font-medium text-[#00DF72]">
          ADMINISTRATION
        </p>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          All Orders
        </h1>
        <p className="mt-2 text-sm text-[#AAB8BC]">
          Monitor store orders and review sales activity.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#365563] bg-[#233A44] p-5">
          <p className="text-sm text-[#AAB8BC]">Orders in Current Result</p>
          <p className="mt-3 text-3xl font-bold text-white">
            {loading ? '—' : pagination.total}
          </p>
        </div>

        <div className="rounded-xl border border-[#365563] bg-[#233A44] p-5">
          <p className="text-sm text-[#AAB8BC]">
            Revenue on This Page
          </p>
          <p className="mt-3 text-3xl font-bold text-[#00DF72]">
            {loading ? '—' : currency(totalRevenue)}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-[#365563] bg-[#233A44] p-5">
        <h2 className="font-semibold text-white">Filter Orders by Date</h2>

        <form
          onSubmit={applyFilters}
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto]"
        >
          <div>
            <label
              htmlFor="from-date"
              className="mb-2 block text-xs text-[#AAB8BC]"
            >
              From Date
            </label>
            <input
              id="from-date"
              type="date"
              value={from}
              max={to || undefined}
              onChange={handleFromChange}
              className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-3 py-3 text-sm text-white outline-none focus:border-[#00DF72]"
            />
          </div>

          <div>
            <label
              htmlFor="to-date"
              className="mb-2 block text-xs text-[#AAB8BC]"
            >
              To Date
            </label>
            <input
              id="to-date"
              type="date"
              value={to}
              min={from || undefined}
              onChange={handleToChange}
              className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-3 py-3 text-sm text-white outline-none focus:border-[#00DF72]"
            />
          </div>

          <button
            type="submit"
            className="self-end rounded-lg bg-[#00DF72] px-5 py-3 text-sm font-semibold text-[#111E22] hover:bg-[#00c965]"
          >
            Apply Filter
          </button>

          <button
            type="button"
            onClick={clearFilters}
            className="self-end rounded-lg border border-[#365563] px-5 py-3 text-sm font-medium text-white hover:border-[#00DF72]"
          >
            Clear
          </button>
        </form>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
          <button
            type="button"
            onClick={refreshOrders}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-[#365563] bg-[#233A44]">
        <div className="border-b border-[#365563] p-5">
          <h2 className="font-semibold text-white">Store Order Records</h2>
          <p className="mt-1 text-sm text-[#AAB8BC]">
            {loading ? 'Loading orders...' : `${pagination.total} matching orders`}
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#AAB8BC]">
            Loading order records...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-semibold text-white">No orders found</p>
            <p className="mt-2 text-sm text-[#AAB8BC]">
              Try changing the date filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#1b3038] text-xs uppercase text-[#AAB8BC]">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Staff Member</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Products</th>
                  <th className="px-5 py-4">Quantity</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#365563]">
                {orders.map((order) => {
                  const staff = order.createdBy || order.user;
                  const itemCount = (order.items || []).reduce(
                    (sum, item) => sum + Number(item.quantity || 0),
                    0
                  );

                  return (
                    <tr key={order._id} className="text-[#E8EFF0]">
                      <td className="px-5 py-4 font-semibold">
                        #{String(order._id || '').slice(-7).toUpperCase()}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {staff?.name || 'Unknown Staff'}
                        </p>
                        <p className="mt-1 text-xs text-[#82949A]">
                          {staff?.email || '—'}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-[#AAB8BC]">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        {order.items?.length || 0}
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

        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-[#365563] p-4">
            <p className="text-xs text-[#AAB8BC]">
              Page {page} of {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setPage((current) => current - 1);
                }}
                className="rounded-lg border border-[#365563] px-4 py-2 text-sm text-white hover:border-[#00DF72] disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1)
                  );
                }}
                className="rounded-lg border border-[#365563] px-4 py-2 text-sm text-white hover:border-[#00DF72] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}