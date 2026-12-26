import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { assetUrl } from '../../lib/assets';
import { cn } from '../../lib/utils';

export function ImageWithFallback({
  src,
  alt = '',
  className,
  imgClassName,
  fallbackClassName,
  fallbackIcon: FallbackIcon = ImageOff,
  fallbackLabel,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div
      className={cn(
        'relative h-full w-full overflow-hidden bg-gradient-to-br from-sand via-[#EAE1D2] to-[#DCD0BD]',
        className,
        fallbackClassName,
      )}
    >
      {!src || failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-ink/30">
          <FallbackIcon className="h-7 w-7" strokeWidth={1.4} />
          {fallbackLabel && (
            <span className="max-w-full truncate text-[10px] font-semibold uppercase tracking-[0.14em]">
              {fallbackLabel}
            </span>
          )}
        </div>
      ) : (
        <img
          src={assetUrl(src)}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      )}
    </div>
  );
}
