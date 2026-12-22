import React, { useState } from 'react';
import { formatDateTime } from '../../utils/dates.js';
import { Modal } from '../common/Modal.jsx';
import { Button } from '../common/Button.jsx';

// Two-step confirmation: check the upload, then confirm for good.
export function SubmitDialog({ assignment, loading, onClose, onConfirm }) {
  const [step, setStep] = useState(1);
  const [uploaded, setUploaded] = useState(false);
  const [note, setNote] = useState('');

  return (
    <Modal open onClose={onClose} size="sm" dismissible={!loading} title={step === 1 ? 'Confirm your upload' : 'Final confirmation'} description={`Step ${step} of 2`}>
      {step === 1 ? (
        <div className="space-y-4 text-sm">
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3">
            <p className="font-semibold">{assignment.title}</p>
            <p className="text-xs text-zinc-500">Due {formatDateTime(assignment.deadline)}</p>
            <a href={assignment.oneDriveLink} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs underline">Open OneDrive folder</a>
          </div>
          <label className="flex items-start gap-2.5">
            <input type="checkbox" checked={uploaded} onChange={(e) => setUploaded(e.target.checked)} className="mt-1" />
            I have uploaded my work to the OneDrive folder.
          </label>
          <label className="block text-xs text-zinc-500">
            Note (optional)
            <textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent p-2 text-sm text-zinc-900 dark:text-zinc-100" />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button disabled={!uploaded} onClick={() => setStep(2)}>Continue</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <p>You are about to mark <strong>{assignment.title}</strong> as submitted. This can’t be undone, and your professor will see the time.</p>
          {note.trim() && <p className="text-xs text-zinc-500">Note: {note.trim()}</p>}
          <div className="flex justify-between gap-2">
            <Button variant="secondary" onClick={() => setStep(1)} disabled={loading}>Back</Button>
            <Button onClick={() => onConfirm(note.trim())} loading={loading}>Confirm submission</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
