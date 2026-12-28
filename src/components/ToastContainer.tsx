import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-16 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((toast) => {
        const style =
          toast.type === 'error'
            ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
            : toast.type === 'info'
              ? 'border-sky-500/40 bg-slate-900/95 text-sky-100'
              : 'border-emerald-500/40 bg-slate-900/95 text-emerald-100';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-medium shadow-xl backdrop-blur-xl ${style}`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            ) : toast.type === 'info' ? (
              <Info className="h-4 w-4 shrink-0 text-sky-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <span>{toast.message}</span>
            <button
              onClick={() => dismissToast(toast.id)}
              className="ml-1 text-slate-400 hover:text-white"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
