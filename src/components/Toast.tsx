import { CheckCircle2, Info } from 'lucide-react';

export interface ToastState {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function Toast({ toast, onDismiss }: { toast: ToastState | null; onDismiss: () => void }) {
  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[60] w-full max-w-sm -translate-x-1/2 px-4" role="status" aria-live="polite">
      <div
        key={toast.id}
        className="pointer-events-auto flex animate-toast-in items-center gap-3 rounded-xl bg-steel-900 px-4 py-3 shadow-2xl ring-1 ring-steel-700"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-400" />
        <p className="flex-1 text-sm font-medium text-steel-50">{toast.message}</p>
        {toast.actionLabel && toast.onAction && (
          <button
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className="press shrink-0 rounded-md bg-amber-400 px-2.5 py-1 text-xs font-bold text-steel-900 hover:bg-amber-300"
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export function ShortcutHint() {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-40 hidden items-center gap-2 rounded-full bg-steel-900/90 px-3 py-1.5 text-[11px] font-medium text-steel-300 ring-1 ring-steel-700 lg:flex">
      <Info className="h-3 w-3" />
      <kbd className="rounded bg-steel-800 px-1.5 py-0.5 font-mono text-[10px]">N</kbd> new ticket
      <kbd className="rounded bg-steel-800 px-1.5 py-0.5 font-mono text-[10px]">/</kbd> search
    </div>
  );
}
