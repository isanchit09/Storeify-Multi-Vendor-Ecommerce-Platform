import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[65vh] items-center justify-center py-16">
      <div className="w-full max-w-xl text-center">
        <p className="font-display text-[110px] leading-none tracking-[-0.06em] text-brand-700/20">
          404
        </p>
        <div className="-mt-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted shadow-sm">
            <Compass className="h-3.5 w-3.5" />
            A wrong turn
          </span>
          <h1 className="mt-5 text-[34px] leading-tight sm:text-[42px]">
            This shelf is empty.
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
            The page you’re looking for may have moved, sold out, or never existed. The good
            things are still just over here.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Link to="/products">
              <Button variant="dark" iconRight={ArrowRight}>
                Shop the marketplace
              </Button>
            </Link>
            <Link to="/">
              <Button variant="secondary">Back home</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
