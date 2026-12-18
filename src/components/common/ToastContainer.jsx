import React from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { IconCheckCircle, IconX } from './Icons.jsx';

export function ToastContainer() {
  const { toasts, dismissToast } = useDashboard();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-lg border border-zinc-800 dark:border-zinc-200 text-xs animate-fade-in"
        >
          <div className="flex items-center gap-2 min-w-0">
            {toast.tone === 'success' && (
              <IconCheckCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
            )}
            <span className="truncate font-medium">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="opacity-60 hover:opacity-100 shrink-0"
            aria-label="Dismiss notification"
          >
            <IconX className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
