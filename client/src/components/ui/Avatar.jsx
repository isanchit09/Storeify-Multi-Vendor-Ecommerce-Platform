import { useState } from 'react';
import { assetUrl } from '../../lib/assets';
import { initials } from '../../lib/format';
import { cn } from '../../lib/utils';

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-20 w-20 text-2xl',
};

export function Avatar({ name = '', src, size = 'md', shape = 'circle', className, tone = 'brand' }) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  return (
    <span
      className={cn(
        'inline-grid shrink-0 place-items-center overflow-hidden font-semibold uppercase',
        SIZES[size] || SIZES.md,
        shape === 'square' ? 'rounded-xl' : 'rounded-full',
        tone === 'brand'
          ? 'bg-brand-100 text-brand-800'
          : tone === 'sand'
            ? 'bg-sand text-ink-soft'
            : 'bg-ink text-paper',
        className,
      )}
      aria-hidden={!name}
      title={name}
    >
      {showImage ? (
        <img
          src={assetUrl(src)}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}
