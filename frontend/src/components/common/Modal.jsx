import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconX } from './Icons.jsx';

const SIZES = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' };
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Accessible dialog: portal, Esc / backdrop to close, focus moved in and trapped,
// focus restored on close, page scroll locked. variant="side" is a right-hand sheet.
export function Modal({ open, onClose, title, description, children, footer, variant = 'center', size = 'md', dismissible = true }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const dismissibleRef = useRef(dismissible);
  onCloseRef.current = onClose;
  dismissibleRef.current = dismissible;

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const panel = panelRef.current;
    const target = panel.querySelector('[data-autofocus]') || panel.querySelector('input,textarea,select') || panel;
    target.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (dismissibleRef.current) {
          e.stopPropagation();
          onCloseRef.current();
        }
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...panel.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    };
  }, [open]);

  if (!open) return null;
  const side = variant === 'side';

  return createPortal(
    <div className={`fixed inset-0 z-50 flex ${side ? 'justify-end' : 'items-end sm:items-center justify-center sm:p-4'}`}>
      <div
        className="absolute inset-0 bg-zinc-950/50 backdrop-blur-[2px] animate-fade-in"
        onMouseDown={() => dismissible && onClose()}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative w-full flex flex-col bg-white dark:bg-[#121214] border-zinc-200 dark:border-zinc-800 shadow-2xl focus:outline-none ${
          side
            ? 'h-full sm:max-w-xl border-l animate-slide-in-right'
            : `${SIZES[size]} max-h-[92vh] rounded-t-2xl sm:rounded-2xl border animate-fade-in`
        }`}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={!dismissible}
            aria-label="Close dialog"
            className="shrink-0 w-9 h-9 -mr-2 -mt-1 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-40"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
