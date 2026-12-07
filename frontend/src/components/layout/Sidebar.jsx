
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  ClipboardList,
  Boxes,
  LogOut,
  X,
  Store,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';

const adminLinks = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Staff Management', path: '/admin/staff', icon: Users },
  { label: 'All Orders', path: '/admin/orders', icon: ShoppingCart },
];

const staffLinks = [
  { label: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
  { label: 'Browse Products', path: '/staff/products', icon: Boxes },
  { label: 'Create Order', path: '/staff/create-order', icon: ClipboardList },
  { label: 'My Orders', path: '/staff/my-orders', icon: ShoppingCart },
];

function Sidebar({ open, onClose }) {
  const { user, isAdmin, logout } = useAuth();
  const links = isAdmin ? adminLinks : staffLinks;

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#365563] bg-[#233A44] transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#365563] px-6">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00DF72] text-[#111E22]">
              <Store size={21} strokeWidth={2.5} />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">
              Stock<span className="text-[#00DF72]">Square</span>
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#AAB8BC] hover:bg-[#365563] lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pb-3 pt-7">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#82949A]">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4">
          {links.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#365563] text-[#00DF72] shadow-sm'
                    : 'text-[#AAB8BC] hover:bg-[#2C4651] hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#365563] p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#17262E]/50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#365563] font-semibold text-[#00DF72]">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name || 'User'}
              </p>
              <p className="text-xs capitalize text-[#AAB8BC]">
                {user?.role || 'Account'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#AAB8BC] transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
