
import { useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  UserRound,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';

function Navbar({ onMenuClick, onSearch }) {
  const { user } = useAuth();
  const [search, setSearch] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    onSearch?.(search.trim());
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-[#365563] bg-[#17262E]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-[#AAB8BC] hover:bg-[#233A44] lg:hidden"
        >
          <Menu size={22} />
        </button>

        <form
          onSubmit={handleSearch}
          className="flex h-11 w-full max-w-[440px] items-center gap-3 rounded-xl border border-[#365563] bg-[#233A44] px-4 focus-within:border-[#00DF72]"
        >
          <Search size={18} className="shrink-0 text-[#82949A]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products, orders..."
            className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-[#82949A]"
          />
          <button type="submit" className="sr-only">
            Search
          </button>
        </form>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-[#365563] p-2.5 text-[#AAB8BC] transition hover:bg-[#233A44] hover:text-white"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#00DF72]" />
        </button>

        <div className="hidden h-8 w-px bg-[#365563] sm:block" />

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#365563] text-[#00DF72]">
            {user?.name ? (
              <span className="text-sm font-bold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            ) : (
              <UserRound size={18} />
            )}
          </div>

          <div className="hidden max-w-[130px] sm:block">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || 'User'}
            </p>
            <p className="text-xs capitalize text-[#AAB8BC]">
              {user?.role || 'Account'}
            </p>
          </div>

          <ChevronDown size={16} className="hidden text-[#82949A] sm:block" />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
