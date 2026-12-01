import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'react-toastify';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '../utils/constants';
import { cn } from '../utils/helpers';

/**
 * Drag-and-drop image picker with preview.
 * `preview` is a URL (existing image or blob); `onSelect(file)` / `onRemove()` are called on change.
 */
export default function ImageDropzone({ preview, onSelect, onRemove, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const accept = (file) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG or WEBP images are allowed');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image must be smaller than 5MB');
      return;
    }
    onSelect(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer.files?.[0]);
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(',')}
        className="hidden"
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {preview ? (
        <div className="group relative overflow-hidden rounded-2xl border border-primary-100">
          <img src={preview} alt="Item preview" className="aspect-[4/3] w-full object-cover" />
          <div className="absolute inset-0 flex items-end justify-center gap-2 bg-gradient-to-t from-primary-950/70 via-primary-950/0 to-transparent p-4 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={openPicker}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-bold text-primary-700 shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <RefreshCw size={14} /> Replace
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-2 text-xs font-bold text-white shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <Trash2 size={14} /> Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 text-center transition-all duration-200',
            dragging
              ? 'scale-[1.01] border-primary-500 bg-primary-100/70'
              : 'border-primary-300 bg-primary-50/50 hover:border-primary-500 hover:bg-primary-50',
            error && 'border-rose-400'
          )}
        >
          <span className="relative mb-4">
            <span className="absolute inset-0 rounded-2xl bg-brand-gradient opacity-30 blur-lg" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
              {dragging ? <UploadCloud size={26} /> : <ImagePlus size={26} />}
            </span>
          </span>
          <span className="text-sm font-bold text-primary-950">
            {dragging ? 'Drop your image here' : 'Drag & drop a photo'}
          </span>
          <span className="mt-1 text-xs font-medium text-slate-500">
            or <span className="font-bold text-primary-600">browse files</span> · JPG, PNG, WEBP up to 5MB
          </span>
        </button>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
