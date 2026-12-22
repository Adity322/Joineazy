import React, { useState } from 'react';
import { api } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { formatDateTime } from '../../utils/dates.js';
import { ProgressBar } from '../common/ProgressBar.jsx';

// Completion card and submission list shown inside the assignment panel.
export function Roster({ assignment }) {
  const [filter, setFilter] = useState('all');
  const { data } = useAsync(() => api.assignments.getTracking(assignment.id), [assignment.id, assignment.updatedAt]);
  if (!data) return <div className="h-32 rounded-lg bg-zinc-200/60 dark:bg-zinc-800/50 animate-pulse" aria-busy="true" />;

  const done = data.submittedList.map((i) => ({ ...i, done: true }));
  const rows = filter === 'submitted' ? done : filter === 'pending' ? data.pendingList : [...done, ...data.pendingList];

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const csv = [['Name', 'Status', 'Submitted at'], ...rows.map((r) => [r.name, r.done ? 'Submitted' : 'Pending', r.done ? formatDateTime(r.ackedAt) : ''])]
      .map((line) => line.map(cell).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = `${assignment.title}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
        <p className="flex justify-between text-sm font-medium"><span>Class completion rate</span><span>{data.percent}%</span></p>
        <ProgressBar value={data.submitted} max={data.total} label="Submission progress" className="mt-2" />
        <p className="mt-2 text-xs text-zinc-500">{data.submitted} of {data.total} {data.unit}s submitted</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-0.5 rounded-md border border-zinc-200 dark:border-zinc-800">
          {[['all', 'All', data.total], ['submitted', 'Submitted', data.submitted], ['pending', 'Pending', data.pending]].map(([id, text, n]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`px-2.5 py-1 rounded text-xs ${filter === id ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-500'}`}>{text} ({n})</button>
          ))}
        </div>
        <button type="button" onClick={exportCsv} disabled={!rows.length} className="text-xs font-medium underline disabled:opacity-50">Export CSV</button>
      </div>
      <ul className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
        {rows.map((r) => (
          <li key={r.id} className="flex justify-between gap-3 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-medium">{r.name}</p>
              <p className="text-[11px] text-zinc-500">
                {data.unit === 'group' ? `${r.done ? `Acknowledged by ${r.ackedBy.name}. ` : `Leader: ${r.leader.name}. `}Members: ${r.members.map((m) => m.name).join(', ')}` : r.rollNo}
              </p>
              {r.note && <p className="text-[11px] italic text-zinc-500 break-words">“{r.note}”</p>}
            </div>
            <div className="shrink-0 text-right text-[11px]">
              <p className={r.done ? 'text-emerald-600 font-medium' : assignment.isOverdue ? 'text-red-600' : 'text-zinc-500'}>{r.done ? (r.late ? 'Submitted late' : 'Submitted') : 'Not submitted'}</p>
              {r.done && <p className="text-zinc-400">{formatDateTime(r.ackedAt)}</p>}
            </div>
          </li>
        ))}
        {!rows.length && <li className="p-6 text-center text-xs text-zinc-500">No {data.unit}s in this view.</li>}
      </ul>
      {data.unit === 'group' && data.noGroupStudents.length > 0 && (
        <p className="text-xs text-amber-700 dark:text-amber-400">Students without a group: {data.noGroupStudents.map((s) => s.name).join(', ')}</p>
      )}
    </div>
  );
}
