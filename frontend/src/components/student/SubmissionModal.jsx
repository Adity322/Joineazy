import { createPortal } from 'react-dom';
import React, { useState, useEffect } from 'react';
import { IconX, IconExternalLink, IconCheckCircle } from '../common/Icons.jsx';
import { formatFullDate } from '../../utils/dateUtils.js';

export function SubmissionModal({ assignment, onClose, onConfirm }) {
  const [step, setStep] = useState(1);
  const [uploadedChecked, setUploadedChecked] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!assignment) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-modal-title"
    >
      <div
        className="w-full max-w-md rounded-xl bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Step {step} of 2 · Submission Verification
            </div>
            <h2
              id="submission-modal-title"
              className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5"
            >
              {step === 1 ? 'Confirm Drive Upload' : 'Final Confirmation'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close modal"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {step === 1 ? (
          <div className="p-5 space-y-4">
            <div className="rounded-lg bg-[#F7F7F5] dark:bg-[#0B0B0C] border border-zinc-200 dark:border-zinc-800 p-3.5">
              <div className="font-mono text-[11px] text-zinc-500">{assignment.code}</div>
              <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {assignment.title}
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Due {formatFullDate(assignment.dueDate)}
              </div>
              <a
                href={assignment.driveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-4 hover:opacity-80"
              >
                <span>Open Google Drive submission folder</span>
                <IconExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={uploadedChecked}
                onChange={(e) => setUploadedChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 accent-zinc-900 dark:accent-zinc-100"
              />
              <span className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                I have uploaded my deliverables to the shared Drive folder with proper access
                permissions.
              </span>
            </label>

            <div>
              <label
                htmlFor="submission-note"
                className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1"
              >
                Optional submission note
              </label>
              <textarea
                id="submission-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Uploaded final PDF report and benchmark scripts..."
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C] px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!uploadedChecked}
                onClick={() => setStep(2)}
                className="px-3.5 py-2 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-800 dark:hover:bg-white transition-colors"
              >
                Yes, I have submitted
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="flex items-start gap-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/70 p-3.5">
              <IconCheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed">
                You are about to mark <span className="font-semibold">{assignment.title}</span> as{' '}
                <span className="font-semibold">Submitted</span>. Your professor will immediately
                see the timestamped confirmation in their review dashboard.
              </div>
            </div>

            {note.trim() && (
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-xs">
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Attached Note
                </div>
                <p className="text-zinc-700 dark:text-zinc-300">{note.trim()}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-3 py-2 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                ← Back
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => onConfirm(assignment.id, note)}
                  className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors"
                >
                  Confirm Final Submission
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}