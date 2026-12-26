import { Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search',
  className,
  inputClassName,
  onKeyDown,
  ...props
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
      <input
        type="search"
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={cn('input-base h-11 pl-10 pr-9 [&::-webkit-search-cancel-button]:hidden', inputClassName)}
        {...props}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.({ target: { value: '' } })}
          className="absolute right-3 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          aria-label="Clear search"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
