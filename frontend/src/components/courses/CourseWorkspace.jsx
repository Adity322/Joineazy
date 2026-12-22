import React, { useState } from 'react';
import { api } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDateTime } from '../../utils/dates.js';
import { Button } from '../common/Button.jsx';
import { SubmitDialog } from '../student/SubmitDialog.jsx';

const card = 'rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214]';
const label = 'text-xs font-medium text-zinc-500 dark:text-zinc-400';
const input = 'h-9 px-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-sm';

function statusOf(a) {
  if (a.tracking) return { text: `${a.tracking.submitted}/${a.tracking.total} submitted`, tone: 'text-zinc-500' };
  const s = a.myStatus.state;
  if (s === 'acknowledged') return { text: 'Submitted', tone: 'text-emerald-600' };
  if (a.isOverdue) return { text: 'Overdue', tone: 'text-red-600' };
  return { text: s === 'no-group' ? 'No group' : 'Pending', tone: 'text-amber-600' };
}

// Master-detail assignment view used by both roles.
export function CourseWorkspace({ assignments, renderActions }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState(null);
  const visible = assignments.filter((a) => {
    const done = a.tracking ? a.tracking.total > 0 && a.tracking.pending === 0 : a.myStatus.state === 'acknowledged';
    if (status === 'submitted' && !done) return false;
    if (status === 'pending' && done) return false;
    if (status === 'overdue' && (done || !a.isOverdue)) return false;
    return `${a.title} ${a.description}`.toLowerCase().includes(q.trim().toLowerCase());
  });
  const isMobile = useMediaQuery('(max-width: 1023px)');
  // Phones and tablets start closed; desktop always shows one assignment.
  const active = visible.find((a) => a.id === selected) || (isMobile ? undefined : visible[0]);

  const details = (a) => (
    <>
      {isMobile && <p className={label}>{a.submissionType === 'group' ? 'Group' : 'Individual'} submission</p>}
            <section>
              <h3 className={`${label} mb-2`}>Brief and deliverables</h3>
              <p className="text-sm leading-relaxed whitespace-pre-line break-words">{a.description}</p>
            </section>
            <div className="rounded-lg bg-[#F7F7F5] dark:bg-[#0B0B0C] border border-zinc-200 dark:border-zinc-800 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className={label}>OneDrive folder</p>
                <p className="text-xs truncate">{a.oneDriveLink}</p>
              </div>
              <a href={a.oneDriveLink} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline">Open OneDrive</a>
            </div>
      {renderActions(a)}
    </>
  );

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <input type="search" aria-label="Search assignments" placeholder="Search assignments" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 w-full sm:w-64 px-4 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/30" />
        <div role="group" aria-label="Filter by status" className="grid grid-cols-4 sm:flex gap-1 p-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214]">
          {['all', 'pending', 'submitted', 'overdue'].map((id) => (
            <button key={id} type="button" aria-pressed={status === id} onClick={() => setStatus(id)} className={`h-8 sm:px-4 rounded-full text-xs font-medium capitalize transition-colors ${status === id ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}>
              {id}
            </button>
          ))}
        </div>
      </div>
      {!visible.length ? (
        <p className={`${card} p-10 text-center text-sm text-zinc-500`}>No assignments match your filter.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12 items-start">
          <ul className={`${card} lg:col-span-5 divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden`}>
            {visible.map((a) => {
              const s = statusOf(a);
              const open = a.id === active?.id;
              return (
                <li key={a.id}>
                  <button type="button" aria-pressed={isMobile ? undefined : open} aria-expanded={isMobile ? open : undefined} onClick={() => setSelected(isMobile && open ? null : a.id)} className={`w-full flex items-center gap-3 text-left p-4 lg:p-3.5 border-l-2 ${open ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900/[0.04] dark:bg-zinc-100/[0.06]' : 'border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900/40'}`}>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium">{a.title}</span>
                      <span className="mt-1.5 flex flex-wrap justify-between gap-x-2 text-xs">
                        <span className={s.tone}>{s.text}</span>
                        <span className={a.isOverdue ? 'text-red-600' : 'text-zinc-500'}>{formatDateTime(a.deadline)}</span>
                      </span>
                    </span>
                    {isMobile && <span aria-hidden="true" className={`text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>}
                  </button>
                  {isMobile && open && <div className="p-4 space-y-4 border-t border-zinc-100 dark:border-zinc-800 animate-fade-in">{details(a)}</div>}
                </li>
              );
            })}
          </ul>
          {!isMobile && active && (
            <article className={`${card} lg:col-span-7 p-5 space-y-5`}>
              <header className="flex flex-wrap justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div>
                  <h2 className="text-lg font-semibold">{active.title}</h2>
                  <p className={label}>{active.submissionType === 'group' ? 'Group' : 'Individual'} submission</p>
                </div>
                <div className="text-right">
                  <p className={label}>Deadline</p>
                  <p className={`text-sm font-medium ${active.isOverdue ? 'text-red-600' : ''}`}>{formatDateTime(active.deadline)}</p>
                </div>
              </header>
              {details(active)}
            </article>
          )}
        </div>
      )}
    </div>
  );
}

export function StudentActions({ assignment, onChange }) {
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const s = assignment.myStatus;

  const confirm = async (note) => {
    setBusy(true);
    try {
      await api.assignments.acknowledgeAssignment(assignment.id, note);
      toast.success('Submission acknowledged.');
      await onChange();
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
    setConfirming(false);
  };

  if (s.state === 'acknowledged') {
    return (
      <p className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-4 text-sm font-medium text-emerald-800 dark:text-emerald-300">
        ✓ Acknowledged by {s.ackedBy.name} on {formatDateTime(s.ackedAt)}{s.late ? ' (late)' : ''}
      </p>
    );
  }
  if (s.state === 'no-group') {
    return (
      <div className="rounded-lg border border-amber-200 dark:border-amber-900 p-4 space-y-3">
        <p className="text-sm">You are not part of any group. Create or join one to submit this assignment.</p>
        <Button onClick={() => document.getElementById('group-panel')?.scrollIntoView({ behavior: 'smooth' })}>Create or join a group</Button>
      </div>
    );
  }
  if (!s.canAcknowledge) return <p className="text-sm text-zinc-500">Only your group leader, {s.group.leader.name}, can acknowledge this.</p>;
  return (
    <>
      <Button onClick={() => setConfirming(true)}>Yes, I have submitted</Button>
      {confirming && <SubmitDialog assignment={assignment} loading={busy} onClose={() => setConfirming(false)} onConfirm={confirm} />}
    </>
  );
}

export function GroupPanel({ courseId, onChange }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const { data, reload } = useAsync(async () => {
    const [mine, all] = await Promise.all([api.groups.getMyGroup(courseId), api.groups.listGroups(courseId)]);
    return { mine, all };
  }, [courseId]);
  if (!data) return null;

  const act = async (fn, message) => {
    try {
      await fn();
      toast.success(message);
      setName('');
      await Promise.all([reload(), onChange()]);
    } catch (err) {
      toast.error(err.fields?.name || err.message);
    }
  };
  const { mine, all } = data;

  return (
    <section id="group-panel" className={`${card} mt-6 p-5`}>
      <h2 className="font-semibold">{mine ? `Your group: ${mine.name}` : 'Groups in this course'}</h2>
      {mine ? (
        <ul className="mt-2 text-sm space-y-1">
          {mine.members.map((m) => <li key={m.id}>{m.name}{m.id === mine.leader.id ? ' (leader)' : ''}</li>)}
        </ul>
      ) : (
        <>
          <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
            {all.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>{g.name}: {g.members.map((m) => m.name).join(', ')} (leader {g.leader.name})</span>
                <Button variant="secondary" disabled={g.isFull} onClick={() => act(() => api.groups.joinGroup(g.id), `Joined ${g.name}.`)}>{g.isFull ? 'Full' : 'Join'}</Button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <input aria-label="New group name" placeholder="New group name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
            <Button onClick={() => act(() => api.groups.createGroup(courseId, { name }), 'Group created. You are the leader.')}>Create group</Button>
          </div>
        </>
      )}
    </section>
  );
}

