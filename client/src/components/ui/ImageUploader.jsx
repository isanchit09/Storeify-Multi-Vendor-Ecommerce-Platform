import { useRef, useState } from 'react';
import { ImagePlus, Link2, Loader2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage, uploadApi } from '../../lib/api';
import { assetUrl } from '../../lib/assets';
import { cn } from '../../lib/utils';
import { Input } from './Form';

export function ImageUploader({
  value,
  onChange,
  multiple = false,
  max = 6,
  folder = 'products',
  label,
  hint = 'JPG, PNG, WebP or AVIF · up to 5 MB',
  className,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');
  const images = multiple ? value || [] : value ? [value] : [];

  const addImages = (urls) => {
    if (multiple) {
      onChange([...images, ...urls].slice(0, max));
    } else {
      onChange(urls[0]);
    }
  };

  const removeImage = (image) => {
    if (multiple) onChange(images.filter((entry) => entry !== image));
    else onChange('');
  };

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    const room = multiple ? max - images.length : 1;
    if (multiple && room <= 0) {
      toast.error(`You can add up to ${max} images.`);
      return;
    }

    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files.slice(0, room)) {
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is larger than 5 MB.`);
          continue;
        }
        const result = await uploadApi.image(file, folder);
        uploaded.push(result.url);
      }
      if (uploaded.length) {
        addImages(uploaded);
        toast.success(uploaded.length === 1 ? 'Image uploaded.' : `${uploaded.length} images uploaded.`);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not upload that image.'));
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = () => {
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      toast.error('Paste a valid http(s) image URL.');
      return;
    }
    addImages([trimmed]);
    setUrl('');
  };

  return (
    <div className={className}>
      {label && <p className="field-label">{label}</p>}
      <div className={cn('grid gap-3', multiple ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1')}>
        {images.map((image) => (
          <div
            key={image}
            className={cn(
              'group relative overflow-hidden rounded-xl border border-line bg-paper',
              multiple ? 'aspect-square' : 'aspect-[16/9]',
            )}
          >
            <img src={assetUrl(image)} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(image)}
              className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-ink/80 text-white opacity-90 backdrop-blur transition hover:bg-ink"
              aria-label="Remove image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            {multiple && image === images[0] && (
              <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink">
                Cover
              </span>
            )}
          </div>
        ))}

        {(multiple ? images.length < max : images.length === 0) && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={cn(
              'flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-paper/60 text-muted transition hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-700 disabled:opacity-60',
              multiple ? 'aspect-square' : 'aspect-[16/9]',
            )}
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm">
                <ImagePlus className="h-4 w-4" />
              </span>
            )}
            <span className="text-xs font-semibold">
              {uploading ? 'Uploading…' : 'Upload image'}
            </span>
            <span className="text-[10px]">{hint}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={multiple}
        onChange={handleFiles}
        className="hidden"
      />

      <div className="mt-3 flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/60" />
          <Input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddUrl();
              }
            }}
            placeholder="or paste an image URL"
            className="h-9 py-1.5 pl-9 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={handleAddUrl}
          disabled={!url.trim()}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[11px] font-semibold text-ink-soft transition hover:border-ink/25 disabled:opacity-40"
        >
          <Upload className="h-3 w-3" />
          Add URL
        </button>
      </div>
    </div>
  );
}
