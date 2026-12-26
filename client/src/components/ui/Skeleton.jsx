import { cn } from '../../lib/utils';

export function Skeleton({ className }) {
  return <div className={cn('skeleton', className)} />;
}

export function ProductGridSkeleton({ count = 8, className }) {
  return (
    <div className={cn('grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
          <Skeleton className="mt-3 h-3 w-24" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-2 h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="table-shell">
      <div className="border-b border-line bg-paper px-5 py-4">
        <Skeleton className="h-3 w-32" />
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 border-b border-line/70 px-5 py-4 last:border-0">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="ml-auto h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}
