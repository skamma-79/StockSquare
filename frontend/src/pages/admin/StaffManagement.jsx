
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Clock3,
  Check,
  Ban,
  RefreshCw,
} from 'lucide-react';

import {
  getStaffMembers,
  updateStaffStatus,
} from '../../services/userService';

import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const getStaffList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.staff)) return response.staff;
  if (Array.isArray(response?.users)) return response.users;
  if (Array.isArray(response?.data?.staff)) return response.data.staff;
  if (Array.isArray(response?.data?.users)) return response.data.users;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

function StaffManagement() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [actionTarget, setActionTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  const fetchStaff = useCallback(() => {
    return getStaffMembers()
      .then((response) => setStaff(getStaffList(response)))
      .catch((err) => {
        setError(err.message || 'Unable to load staff members.');
        setStaff([]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const refreshStaff = () => {
    setLoading(true);
    setError('');
    fetchStaff();
  };

  const counts = useMemo(
    () => ({
      total: staff.length,
      pending: staff.filter((member) => member.status === 'pending').length,
      approved: staff.filter((member) => member.status === 'approved').length,
      blocked: staff.filter((member) => member.status === 'blocked').length,
    }),
    [staff]
  );

  const filteredStaff = useMemo(() => {
    const term = search.trim().toLowerCase();

    return staff.filter((member) => {
      const matchesSearch =
        !term ||
        member.name?.toLowerCase().includes(term) ||
        member.email?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === 'all' || member.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [staff, search, statusFilter]);

  const handleStatusChange = async () => {
    if (!actionTarget?._id || !actionTarget?.nextStatus) return;

    setUpdating(true);
    setError('');

    try {
      await updateStaffStatus(actionTarget._id, actionTarget.nextStatus);

      setStaff((current) =>
        current.map((member) =>
          member._id === actionTarget._id
            ? { ...member, status: actionTarget.nextStatus }
            : member
        )
      );

      setActionTarget(null);
    } catch (err) {
      setError(err.message || 'Unable to update staff status.');
    } finally {
      setUpdating(false);
    }
  };

  const openStatusConfirmation = (member, nextStatus) => {
    setActionTarget({
      ...member,
      nextStatus,
    });
  };

  const statusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-500/10 text-amber-400',
      approved: 'bg-[#00DF72]/10 text-[#00DF72]',
      blocked: 'bg-red-500/10 text-red-400',
    };

    return (
      <span
        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${
          styles[status] || 'bg-[#365563] text-[#AAB8BC]'
        }`}
      >
        {status || 'Unknown'}
      </span>
    );
  };

  const columns = [
    {
      key: 'staff',
      label: 'Staff Member',
      render: (row) => (
        <div className="flex min-w-[190px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#365563] font-bold text-[#00DF72]">
            {(row.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">
              {row.name || 'Unnamed user'}
            </p>
            <p className="mt-1 truncate text-xs text-[#82949A]">
              {row.email || 'No email'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Registered',
      render: (row) =>
        row.createdAt
          ? new Date(row.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '—',
    },
    {
      key: 'status',
      label: 'Account Status',
      render: (row) => statusBadge(row.status),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex min-w-[150px] flex-wrap items-center gap-2">
          {row.status !== 'approved' && (
            <button
              type="button"
              onClick={() => openStatusConfirmation(row, 'approved')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#00DF72]/30 px-3 py-2 text-xs font-semibold text-[#00DF72] transition hover:bg-[#00DF72]/10"
            >
              <Check size={14} />
              {row.status === 'blocked' ? 'Unblock' : 'Approve'}
            </button>
          )}

          {row.status === 'approved' && (
            <button
              type="button"
              onClick={() => openStatusConfirmation(row, 'blocked')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
            >
              <Ban size={14} />
              Block
            </button>
          )}

          {row.status === 'pending' && (
            <button
              type="button"
              onClick={() => openStatusConfirmation(row, 'blocked')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
            >
              <UserX size={14} />
              Block
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Access Control"
        title="Staff Management"
        description="Review registration requests and manage staff account access."
        action={
          <button
            type="button"
            onClick={refreshStaff}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#365563] px-4 py-3 text-sm font-semibold text-[#AAB8BC] transition hover:bg-[#233A44] hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#AAB8BC]">Total Staff</p>
            <Users size={20} className="text-[#00DF72]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{counts.total}</p>
        </div>

        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#AAB8BC]">Pending Approval</p>
            <Clock3 size={20} className="text-amber-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-amber-400">{counts.pending}</p>
        </div>

        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#AAB8BC]">Approved</p>
            <UserCheck size={20} className="text-[#00DF72]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#00DF72]">{counts.approved}</p>
        </div>

        <div className="rounded-2xl border border-[#365563] bg-[#233A44] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#AAB8BC]">Blocked</p>
            <UserX size={20} className="text-red-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-red-400">{counts.blocked}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#365563] bg-[#233A44] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="flex-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search staff by name or email..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter staff by account status"
            className="h-11 rounded-xl border border-[#365563] bg-[#17262E] px-4 text-sm text-white outline-none focus:border-[#00DF72] lg:w-56"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </section>

      {error && <ErrorMessage message={error} onRetry={refreshStaff} />}

      {loading ? (
        <LoadingSpinner label="Loading staff members..." />
      ) : filteredStaff.length === 0 ? (
        <EmptyState
          title="No staff members found"
          description={
            staff.length
              ? 'Try changing your search or status filter.'
              : 'New staff registrations will appear here for approval.'
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              Registered Staff
            </h2>
            <p className="text-sm text-[#AAB8BC]">
              Showing {filteredStaff.length} of {staff.length} staff members
            </p>
          </div>

          <DataTable columns={columns} data={filteredStaff} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(actionTarget)}
        title={
          actionTarget?.nextStatus === 'approved'
            ? 'Approve Staff Account'
            : 'Block Staff Account'
        }
        message={
          actionTarget?.nextStatus === 'approved'
            ? `Allow ${actionTarget?.name || 'this staff member'} to access StockSquare?`
            : `Block ${actionTarget?.name || 'this staff member'} from accessing StockSquare?`
        }
        confirmText={
          actionTarget?.nextStatus === 'approved' ? 'Approve Account' : 'Block Account'
        }
        variant={actionTarget?.nextStatus === 'approved' ? 'primary' : 'danger'}
        onCancel={() => !updating && setActionTarget(null)}
        onConfirm={handleStatusChange}
        loading={updating}
      />
    </div>
  );
}

export default StaffManagement;
