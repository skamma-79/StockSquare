
import { Search, X } from 'lucide-react';

function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
}) {
  return (
    <div className="flex h-11 w-full items-center gap-3 rounded-xl border border-[#365563] bg-[#233A44] px-4 transition focus-within:border-[#00DF72]">
      <Search size={18} className="shrink-0 text-[#82949A]" />

      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-[#82949A]"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="shrink-0 text-[#82949A] hover:text-white"
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
