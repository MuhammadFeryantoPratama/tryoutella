import React from 'react';
import { AlertCircle, Trash2, Heart } from 'lucide-react';
import { useDialogStore } from '../store/useDialogStore';

export default function AppDialog() {
  const {
    open,
    type,
    title,
    message,
    confirmText,
    cancelText,
    variant,
    skipKey,
    dontShowAgain,
    setDontShowAgain,
    close,
  } = useDialogStore();

  if (!open) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2D1B2E]/40 p-4 backdrop-blur-xs"
      onClick={() => close(type === 'confirm' ? false : undefined)}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-3xl border-2 border-[#FCEAF1] bg-white p-6 text-center shadow-2xl shadow-[#B81D64]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#FCEAF1] ${
            isDanger ? 'bg-rose-50 text-[#B81D64]' : 'bg-[#FCEAF1] text-[#B81D64]'
          }`}
        >
          {isDanger ? (
            <Trash2 className="h-6 w-6" />
          ) : type === 'confirm' ? (
            <Heart className="h-6 w-6 fill-[#B81D64]" />
          ) : (
            <AlertCircle className="h-6 w-6" />
          )}
        </div>

        <h3 className="text-lg font-extrabold text-[#2D1B2E]">{title}</h3>
        <p className="mt-2 text-xs leading-relaxed text-[#6F5A6A]">{message}</p>

        {type === 'confirm' && skipKey && (
          <label className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FAF4F6] px-3.5 py-1.5 text-[11px] font-medium text-[#6F5A6A]">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#B81D64]"
            />
            Jangan tampilkan pop-up ini lagi
          </label>
        )}

        <div className={`mt-6 flex gap-2.5 ${type === 'confirm' ? 'grid grid-cols-2' : ''}`}>
          {type === 'confirm' && (
            <button
              type="button"
              onClick={() => close(false)}
              className="rounded-full border border-[#EEDCE3] bg-[#FAF4F6] py-2.5 text-xs font-bold text-[#6F5A6A] transition hover:bg-[#FCEAF1] hover:text-[#B81D64]"
            >
              {cancelText || 'Batal'}
            </button>
          )}
          <button
            type="button"
            onClick={() => close(type === 'confirm' ? true : undefined)}
            className="w-full rounded-full bg-[#B81D64] py-2.5 text-xs font-bold text-white shadow-sm shadow-[#B81D64]/20 transition hover:bg-[#961450]"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
