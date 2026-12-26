import { Link } from 'react-router-dom';
import { ArrowUpRight, Package } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { RatingStars } from '../ui/RatingStars';
import { pluralize } from '../../lib/format';
import { cn } from '../../lib/utils';

export function StoreCard({ store, className }) {
  return (
    <Link
      to={`/stores/${store.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-lift',
        className,
      )}
    >
      <div className="relative aspect-[16/8] overflow-hidden">
        <ImageWithFallback
          src={store.banner}
          alt={`${store.name} storefront`}
          fallbackLabel={store.name}
          imgClassName="transition duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur">
          {store.category}
        </span>
      </div>
      <div className="relative flex flex-1 flex-col px-5 pb-5">
        <div className="-mt-8 flex items-end justify-between">
          <Avatar
            name={store.name}
            src={store.logo}
            size="lg"
            shape="square"
            className="ring-4 ring-white"
          />
          <span className="mb-1 grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-soft transition group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <h3 className="mt-3 font-display text-[21px] leading-tight text-ink">{store.name}</h3>
        <p className="mt-1.5 line-clamp-2 min-h-10 text-[13px] leading-relaxed text-muted">
          {store.tagline}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-line/80 pt-3">
          <RatingStars value={store.rating} count={store.reviewCount} />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <Package className="h-3.5 w-3.5" />
            {pluralize(store.productCount || 0, 'item')}
          </span>
        </div>
      </div>
    </Link>
  );
}
