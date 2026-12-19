import { createPortal } from 'react-dom';
import React from 'react';
import { IconTrash } from '../common/Icons.jsx';

export function DeleteDialog({ assignment, onCancel, onConfirm }) {
  if (!assignment) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
    >
      <div
        className="w-full max-w-sm rounded-xl bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 p-5 shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
          <IconTrash className="w-4 h-4" />
        </div>
        <h2
          id="delete-dialog-title"
          className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
        >
          Delete assignment?
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
          <span className="font-medium text-zinc-800 dark:text-zinc-200">{assignment.title}</span>{' '}
          and its recorded submission statuses will be permanently removed from your workspace.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(assignment.id)}
            className="px-3.5 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors"
          >
            Delete Assignment
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}