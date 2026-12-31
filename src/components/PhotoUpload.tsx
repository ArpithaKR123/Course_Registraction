import { useRef, useState, type DragEvent } from 'react';
import { Camera, Trash2, Upload, AlertCircle } from 'lucide-react';
import { validatePhotoDataUrl } from '../utils/validation';

interface PhotoUploadProps {
  photoDataUrl: string;
  photoName: string;
  error?: string;
  onChange: (dataUrl: string, fileName: string, error?: string) => void;
}

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_BYTES = 2 * 1024 * 1024;

export default function PhotoUpload({
  photoDataUrl,
  photoName,
  error,
  onChange,
}: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = (file: File | undefined) => {
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      onChange('', '', 'Please choose a PNG, JPG, or WEBP image.');
      return;
    }

    if (file.size > MAX_BYTES) {
      onChange('', '', 'Profile photo must be 2 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const check = validatePhotoDataUrl(result);
      if (check) {
        onChange('', '', check);
        return;
      }
      onChange(result, file.name, undefined);
    };
    reader.onerror = () => {
      onChange('', '', 'Unable to read the selected image. Please try another file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="flex flex-col">
      <span className="mb-2 text-xs font-semibold tracking-wide text-slate-600">
        Profile Photo (Optional · PNG, JPG, or WEBP up to 2 MB)
      </span>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex items-center gap-4 rounded-xl border border-dashed p-3.5 transition-all duration-150 ${
          dragging
            ? 'border-indigo-500 bg-indigo-50/70'
            : error
            ? 'border-rose-400 bg-rose-50/40'
            : 'border-indigo-950/18 bg-white/65 hover:border-indigo-400/70 hover:bg-white/85'
        }`}
      >
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white bg-gradient-to-br from-blue-50 to-violet-100 shadow-sm">
          {photoDataUrl ? (
            <img
              src={photoDataUrl}
              alt="Applicant profile preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-indigo-500">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <input
            ref={fileInputRef}
            id="profilePhotoInput"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              processFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{photoDataUrl ? 'Change Photo' : 'Upload Photo'}</span>
            </button>

            {photoDataUrl && (
              <button
                type="button"
                aria-label="Remove uploaded profile photo"
                onClick={() => onChange('', '', undefined)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <p className="mt-1.5 text-xs text-slate-500">
            {photoDataUrl ? (
              <span className="block truncate">{photoName || 'Image ready for submission'}</span>
            ) : (
              'Drop PNG, JPG, or WEBP here.'
            )}
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
