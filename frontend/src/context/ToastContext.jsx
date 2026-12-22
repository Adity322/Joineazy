import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { IconAlert, IconCheckCircle, IconX } from '../components/common/Icons.jsx';

const ToastContext = createContext(null);
const DURATION_MS = 4000;

const TONES = {
  success: { icon: IconCheckCircle, color: 'text-emerald-400 dark:text-emerald-600' },
  error: { icon: IconAlert, color: 'text-rose-400 dark:text-rose-600' },
  info: { icon: null, color: '' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (message, tone) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (m) => push(m, 'success'),
      error: (m) => push(m, 'error'),
      info: (m) => push(m, 'info'),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 sm:w-96 pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const { icon: Icon, color } = TONES[t.tone] || TONES.info;
          return (
            <div
              key={t.id}
              role="status"
              className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-lg border border-zinc-800 dark:border-zinc-200 text-sm animate-fade-in"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {Icon && <Icon className={`w-4 h-4 shrink-0 ${color}`} />}
                <span className="font-medium">{t.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="opacity-60 hover:opacity-100 transition-opacity shrink-0"
                aria-label="Dismiss notification"
              >
                <IconX className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
