import React, { useState } from 'react';
import { ImagePlus, ShieldCheck, Trash2 } from 'lucide-react';
import { useFindBack } from '../context/FindBackContext';
import { ITEM_CATEGORIES, validateItemRegistration } from '../utils/findbackLogic';

interface RegisterItemPageProps {
  onNavigate: (path: string) => void;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export function RegisterItemPage({ onNavigate }: RegisterItemPageProps) {
  const { mode, user, registerItem } = useFindBack();

  const [studentName, setStudentName] = useState(user?.displayName || '');
  const [ownerEmail, setOwnerEmail] = useState(user?.email || '');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.photoDataUrl;
      return next;
    });

    if (!file.type.startsWith('image/')) {
      setFieldErrors((prev) => ({
        ...prev,
        photoDataUrl: 'Please select a PNG, JPEG, or WebP image file.',
      }));
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file);
      if (compressed.length > 500_000) {
        setFieldErrors((prev) => ({
          ...prev,
          photoDataUrl: 'Image is too large even after compression. Choose a smaller photo.',
        }));
        return;
      }
      setPhotoDataUrl(compressed);
    } catch (err: unknown) {
      setFieldErrors((prev) => ({
        ...prev,
        photoDataUrl: err instanceof Error ? err.message : 'Unable to process photograph.',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateItemRegistration({
      studentName,
      ownerEmail,
      itemName,
      category,
      description,
      photoDataUrl,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const created = await registerItem({
        studentName,
        ownerEmail,
        itemName,
        category,
        description,
        photoDataUrl,
      });
      onNavigate(`/qr/${created.publicId}`);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Could not register item.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-200">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Register Campus Belonging
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Generates an unpredictable item ID and a downloadable QR code. Your email is never embedded inside the QR URL.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
            Saving to: {mode === 'cloud' ? 'Campus Cloud (PostgreSQL)' : 'Demo Sandbox'}
          </span>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
          {submitError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="studentName" className="block text-sm font-medium text-slate-800 mb-1.5">
                Student Name
              </label>
              <input
                id="studentName"
                name="studentName"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g., Samrat Yaduvanshi"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              {fieldErrors.studentName && (
                <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.studentName}</p>
              )}
            </div>

            <div>
              <label htmlFor="ownerEmail" className="block text-sm font-medium text-slate-800 mb-1.5">
                Email Address (Private)
              </label>
              <input
                id="ownerEmail"
                name="ownerEmail"
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="student@kccitm.edu.in"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              {fieldErrors.ownerEmail && (
                <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.ownerEmail}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="itemName" className="block text-sm font-medium text-slate-800 mb-1.5">
                Item Name
              </label>
              <input
                id="itemName"
                name="itemName"
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Casio fx-991EX Calculator"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              {fieldErrors.itemName && (
                <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.itemName}</p>
              )}
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-800 mb-1.5">
                Item Category
              </label>
              <select
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.category}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-800 mb-1.5">
              Item Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Color, distinguishing marks, stickers, or accessories inside so finders can confirm they have the right item."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            {fieldErrors.description && (
              <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.description}</p>
            )}
          </div>

          <div>
            <label htmlFor="itemPhoto" className="block text-sm font-medium text-slate-800 mb-1.5">
              Optional Item Photograph
            </label>
            {!photoDataUrl ? (
              <label
                htmlFor="itemPhoto"
                className="flex items-center justify-center gap-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-600 hover:border-emerald-500 hover:bg-emerald-50/30 cursor-pointer transition-colors"
              >
                <ImagePlus className="h-5 w-5 text-slate-500" />
                <span>Upload PNG, JPG, or WebP photo (optional)</span>
                <input
                  id="itemPhoto"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void handleFileChange(e)}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <img
                  src={photoDataUrl}
                  alt="Uploaded item preview"
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-md object-cover border border-slate-200"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">Photo attached</p>
                  <p className="text-xs text-slate-500">Compressed automatically for fast QR lookup</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl(null)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            )}
            {fieldErrors.photoDataUrl && (
              <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.photoDataUrl}</p>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
            <p>
              Privacy guarantee: Your email address is used only for recovery notifications and is never shown to finders or stored inside the QR code.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Generating QR Code...' : 'Register Item & Generate QR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
