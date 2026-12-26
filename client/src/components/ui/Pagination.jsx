import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

const buildPages = (page, totalPages) => {
  const windowSize = 5;
  let start = Math.max(1, page - Math.floor(windowSize / 2));
  const end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
};

export function Pagination({ page = 1, totalPages = 1, total, limit, onChange, className }) {
  if (totalPages <= 1) {
    return total !== undefined ? (
      <p className={cn('text-xs text-muted', className)}>
        {total} {total === 1 ? 'result' : 'results'}
      </p>
    ) : null;
  }

  const pages = buildPages(page, totalPages);
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total ?? page * limit);

  return (
    <div className={cn('flex flex-col items-center justify-between gap-4 sm:flex-row', className)}>
      {total !== undefined && limit ? (
        <p className="text-xs tabular text-muted">
          Showing <span className="font-semibold text-ink-soft">{from}–{to}</span> of{' '}
          <span className="font-semibold text-ink-soft">{total}</span>
        </p>
      ) : (
        <span />
      )}
      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onChange?.(page - 1)}
          disabled={page <= 1}
          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-soft transition hover:border-ink/25 disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => onChange?.(number)}
            aria-current={number === page ? 'page' : undefined}
            className={cn(
              'h-9 min-w-9 rounded-full px-2 text-xs font-semibold transition',
              number === page
                ? 'bg-ink text-paper'
                : 'text-ink-soft hover:bg-ink/[0.06] hover:text-ink',
            )}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange?.(page + 1)}
          disabled={page >= totalPages}
          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-soft transition hover:border-ink/25 disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
