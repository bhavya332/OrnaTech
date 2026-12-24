import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastNotice {
  id: number;
  kind: 'success' | 'error';
  message: string;
}

interface ToastProps {
  notice: ToastNotice | null;
  onClose: () => void;
}

export function Toast({ notice, onClose }: ToastProps) {
  if (!notice) return null;

  const isSuccess = notice.kind === 'success';
  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`fixed bottom-5 right-5 z-50 max-w-sm flex items-start gap-3 px-4 py-3 border shadow-lg text-sm transition-opacity ${
        isSuccess
          ? 'bg-[#FAF7F2] border-[#B8860B] text-[#1F1918]'
          : 'bg-[#58111A] border-[#3D0B12] text-white'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="h-4 w-4 text-[#B8860B] shrink-0 mt-0.5" />
      ) : (
        <AlertCircle className="h-4 w-4 text-[#EFE4C8] shrink-0 mt-0.5" />
      )}
      <span className="leading-snug flex-1">{notice.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        className="p-0.5 opacity-75 hover:opacity-100 cursor-pointer shrink-0"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
