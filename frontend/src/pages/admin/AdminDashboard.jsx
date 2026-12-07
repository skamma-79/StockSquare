
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  RefreshCw,
  CalendarDays,
} from 'lucide-react';

import { apiRequest } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';

const today = new Date();
const sevenDaysAgo = new Date();
sevenDaysAgo.setDate(today.getDate() - 6);

const toDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [from, setFrom] = useState(toDateInput(sevenDaysAgo));
  const [to, setTo] = useState(toDateInput(today));
  const [appliedDates, setAppliedDates] = useState({
    from: toDateInput(sevenDaysAgo),
    to: toDateInput(today),
  });

  const fetchDashboard = useCallback((dates) => {
    const params = new URLSearchParams({
      from: dates.from,
      to: dates.to,
      threshold: '5',
    });

    return apiRequest(`/admin/dashboard?${params.toString()}`)
      .then((response) => setDashboard(response))
      .catch((err) => setError(err.message || 'Unable to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchDashboard(appliedDates);
  }, [fetchDashboard, appliedDates]);

  const refreshDashboard = () => {
    setLoading(true);
    setError('');
    fetchDashboard(appliedDates);
  };

  const handleDateFilter = (event) => {
    event.preventDefault();

    if (!from || !to) {
      setError('Please select both start and end dates.');
      return;
    }

    if (from > to) {
      setError('Start date cannot be after end date.');
      return;
    }

    setLoading(true);
    setError('');
    setAppliedDates({ from, to });
  };

  const stats = dashboard?.stats || {};
  const lowStockProducts = dashboard?.lowStock?.products || [];
  const recentOrders = dashboard?.recentOrders || [];
  const dailyRevenue = useMemo(
    () => dashboard?.dailyRevenue || [],
    [dashboard?.dailyRevenue]
  );

  const maxRevenue = useMemo(
    () => Math.max(...dailyRevenue.map((item) => item.revenue || 0), 1),
    [dailyRevenue]
  );

  const orderColumns = [
    {
      key: 'order',
      label: 'Order',
      render: (row) => (
        <span className="font-semibold text-white">
          #{String(row._id || '').slice(-7).toUpperCase()}
        </span>
      ),
    },
    {
      key: 'customer',
      label: 'Created By',
      render: (row) => row.createdBy?.name || 'Unknown',
    },
    {
      key: 'date',
      label: 'Date',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'amount',
      label: 'Total',
      render: (row) => (
        <span className="font-semibold text-white">
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            row.status === 'completed'
              ? 'bg-[#00DF72]/10 text-[#00DF72]'
              : row.status === 'cancelled'
                ? 'bg-red-500/10 text-red-400'
                : 'bg-amber-500/10 text-amber-400'
          }`}
        >
          {row.status || 'pending'}
        </span>
      ),
    },
  ];

  const lowStockColumns = [
    {
      key: 'name',
      label: 'Product',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.name}</p>
          <p className="mt-1 text-xs text-[#82949A]">{row.sku}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
    },
    {
      key: 'stock',
      label: 'Available Stock',
      render: (row) => (
        <span className="font-bold text-amber-400">{row.stock}</span>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: () => (
        <Link
          to="/admin/products"
          className="text-sm font-semibold text-[#00DF72] hover:underline"
        >
          Manage
        </Link>
      ),
    },
  ];

  if (loading && !dashboard) {
    return <LoadingSpinner label="Loading admin dashboard..." fullPage />;
  }

  if (error && !dashboard) {
    return <ErrorMessage message={error} onRetry={refreshDashboard} />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Admin Dashboard"
        description="Monitor store performance, inventory levels and recent orders."
        action={
          <button
            type="button"
            onClick={refreshDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#365563] px-4 py-2.5 text-sm font-semibold text-[#AAB8BC] transition hover:bg-[#233A44] hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      <form
        onSubmit={handleDateFilter}
        className="flex flex-col gap-3 rounded-2xl border border-[#365563] bg-[#233A44] p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label
            htmlFor="dashboard-from"
            className="mb-2 block text-xs font-semibold text-[#AAB8BC]"
          >
            From date
          </label>
          <input
            id="dashboard-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => setFrom(event.target.value)}
            className="h-11 w-full rounded-xl border border-[#365563] bg-[#17262E] px-3 text-sm text-white outline-none focus:border-[#00DF72]"
          />
        </div>

        <div className="flex-1">
          <label
            htmlFor="dashboard-to"
            className="mb-2 block text-xs font-semibold text-[#AAB8BC]"
          >
            To date
          </label>
          <input
            id="dashboard-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => setTo(event.target.value)}
            className="h-11 w-full rounded-xl border border-[#365563] bg-[#17262E] px-3 text-sm text-white outline-none focus:border-[#00DF72]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#00DF72] px-5 text-sm font-bold text-[#111E22] transition hover:bg-[#00c965] disabled:opacity-50"
        >
          <CalendarDays size={17} />
          Apply Filter
        </button>
      </form>

      {error && (
        <ErrorMessage
          message={error}
          onRetry={refreshDashboard}
        />
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={stats.totalProducts ?? '—'}
          icon="package"
          helper="Products in inventory"
        />
        <StatCard
          title="Total Staff"
          value={stats.totalStaff ?? '—'}
          icon="users"
          helper={`${stats.pendingStaff ?? 0} pending approvals`}
        />
        <StatCard
          title="Orders"
          value={stats.totalOrders ?? '—'}
          icon="orders"
          helper={`${stats.completedOrders ?? 0} completed`}
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue ?? 0)}
          icon="revenue"
          helper="Completed orders in selected period"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5 xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Daily Revenue</h2>
              <p className="mt-1 text-sm text-[#AAB8BC]">
                Revenue from completed orders
              </p>
            </div>
            <span className="rounded-lg bg-[#00DF72]/10 px-3 py-1.5 text-xs font-semibold text-[#00DF72]">
              {dailyRevenue.length} days with sales
            </span>
          </div>

          {dailyRevenue.length === 0 ? (
            <EmptyState
              title="No revenue data"
              description="No completed orders were found for the selected dates."
            />
          ) : (
            <div className="space-y-4">
              {dailyRevenue.map((item) => (
                <div
                  key={item._id}
                  className="grid grid-cols-[82px_1fr_auto] items-center gap-3"
                >
                  <span className="text-xs text-[#AAB8BC]">{item._id}</span>

                  <div className="h-3 overflow-hidden rounded-full bg-[#17262E]">
                    <div
                      className="h-full rounded-full bg-[#00DF72] transition-all"
                      style={{
                        width: `${Math.max(
                          2,
                          (item.revenue / maxRevenue) * 100
                        )}%`,
                      }}
                    />
                  </div>

                  <span className="text-right text-xs font-semibold text-white">
                    {formatCurrency(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Inventory Alert</h2>
              <p className="mt-1 text-sm text-[#AAB8BC]">
                Stock at or below 5 units
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <AlertTriangle size={21} />
            </div>
          </div>

          <p className="mt-5 text-4xl font-bold text-amber-400">
            {dashboard?.lowStock?.count ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#82949A]">
            Products need attention
          </p>

          <Link
            to="/admin/products"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#00DF72] hover:underline"
          >
            Manage inventory <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Low Stock Products</h2>
            <p className="mt-1 text-sm text-[#AAB8BC]">
              Products requiring restocking
            </p>
          </div>

          <Link
            to="/admin/products"
            className="text-sm font-semibold text-[#00DF72] hover:underline"
          >
            View all products
          </Link>
        </div>

        {lowStockProducts.length === 0 ? (
          <EmptyState
            title="Inventory looks good"
            description="No products are below the low-stock threshold."
          />
        ) : (
          <DataTable
            columns={lowStockColumns}
            data={lowStockProducts}
          />
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Orders</h2>
            <p className="mt-1 text-sm text-[#AAB8BC]">
              Latest orders in the selected period
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="text-sm font-semibold text-[#00DF72] hover:underline"
          >
            View all orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <EmptyState
            title="No orders found"
            description="Orders will appear here when staff members create them."
          />
        ) : (
          <DataTable
            columns={orderColumns}
            data={recentOrders}
          />
        )}
      </section>

      {loading && dashboard && (
        <div className="flex items-center gap-2 text-xs text-[#82949A]">
          <RefreshCw size={14} className="animate-spin" />
          Updating dashboard...
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
