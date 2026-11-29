import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ message, type = 'error', onClose }) {
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-[440px] px-4 pointer-events-none animate-in fade-in slide-in-from-top-3 duration-200">
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl shadow-float border pointer-events-auto ${
          isError
            ? 'bg-[#1B2A1F] border-[#1B2A1F] text-white'
            : 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20]'
        }`}
      >
        <div className="flex items-center gap-2.5 text-xs font-medium">
          {isError ? (
            <AlertCircle size={17} className="flex-shrink-0 text-[#F9A825]" />
          ) : (
            <CheckCircle2 size={17} className="flex-shrink-0 text-[#2E7D32]" />
          )}
          <span className="leading-snug">{message}</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:opacity-75 rounded-full transition-opacity flex-shrink-0 ml-1"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
