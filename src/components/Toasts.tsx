import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useStore } from '@/store/StoreContext';
import { cn } from '@/lib/format';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismissToast(t.id)}
          className="pointer-events-auto flex animate-slide-in items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-left shadow-xl shadow-neutral-300/40"
        >
          {t.tone === 'success' && <CheckCircle2 className="h-5 w-5 shrink-0 text-primary-600" />}
          {t.tone === 'info' && <Info className="h-5 w-5 shrink-0 text-accent-500" />}
          {t.tone === 'error' && <XCircle className="h-5 w-5 shrink-0 text-error-500" />}
          <span className="text-sm text-neutral-800">{t.message}</span>
        </button>
      ))}
    </div>
  );
}
