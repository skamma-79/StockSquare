function Pagination({
  currentPage,
  page,
  totalPages = 1,
  onPageChange,
  setPage,
  siblingCount = 1,
  className = '',
}) {
  const activePage = Number(currentPage ?? page ?? 1);
  const changePage = onPageChange ?? setPage;

  const safeTotalPages = Math.max(1, Number(totalPages) || 1);

  if (safeTotalPages <= 1) return null;

  const getPages = () => {
    const pages = [];
    const start = Math.max(1, activePage - siblingCount);
    const end = Math.min(
      safeTotalPages,
      activePage + siblingCount
    );

    if (start > 1) {
      pages.push(1);

      if (start > 2) pages.push('...');
    }

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    if (end < safeTotalPages) {
      if (end < safeTotalPages - 1) pages.push('...');

      pages.push(safeTotalPages);
    }

    return pages;
  };

  const buttonStyle =
    'min-w-9 h-9 rounded-lg border border-[#365563] px-3 text-sm font-medium transition-colors';

  const inactiveStyle =
    'bg-[#233A44] text-[#AAB8BC] hover:bg-[#365563] hover:text-white';

  const disabledStyle =
    'cursor-not-allowed opacity-40';

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 ${className}`}
    >
      <button
        type="button"
        className={`${buttonStyle} ${inactiveStyle} ${
          activePage === 1 ? disabledStyle : ''
        }`}
        disabled={activePage === 1}
        onClick={() => changePage?.(activePage - 1)}
        aria-label="Previous page"
      >
        Previous
      </button>

      {getPages().map((item, index) =>
        item === '...' ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1 text-[#82949A]"
          >
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => changePage?.(item)}
            aria-current={activePage === item ? 'page' : undefined}
            className={`${buttonStyle} ${
              activePage === item
                ? 'border-[#00DF72] bg-[#00DF72] text-[#111E22]'
                : inactiveStyle
            }`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        className={`${buttonStyle} ${inactiveStyle} ${
          activePage === safeTotalPages ? disabledStyle : ''
        }`}
        disabled={activePage === safeTotalPages}
        onClick={() => changePage?.(activePage + 1)}
        aria-label="Next page"
      >
        Next
      </button>
    </div>
  );
}

export default Pagination;