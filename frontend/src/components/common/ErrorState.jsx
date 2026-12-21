import React from 'react';
import { IconAlert } from './Icons.jsx';

export function ErrorState({ onRetry }) {
  return (
    <div className="p-6 flex items-center justify-center min-h-[65vh] animate-fade-in">
      <div className="max-w-md w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-7 text-center">
        <div className="w-10 h-10 rounded-lg mx-auto bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
          <IconAlert className="w-5 h-5" />
        </div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Unable to load assignment records
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
          A simulated storage or sync error occurred. Your local edits are still intact in browser
          storage.
        </p>
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors"
          >
            Retry Sync
          </button>
        </div>
      </div>
    </div>
  );
}
