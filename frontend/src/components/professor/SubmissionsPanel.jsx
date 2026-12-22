import React, { useState } from 'react';
import { api } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { formatDateTime } from '../../utils/dates.js';
import { initials } from '../../utils/text.js';
import { Modal } from '../common/Modal.jsx';
import { Badge } from '../common/Badge.jsx';
import { ProgressBar } from '../common/ProgressBar.jsx';
import { InlineError } from '../common/EmptyState.jsx';
import { IconAlert, IconCheckCircle, IconClock } from '../common/Icons.jsx';

function Row({ avatar, title, subtitle, right }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center text-xs font-semibold shrink-0" aria-hidden="true">
        {avatar}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{title}</p>
        {subtitle && <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>}
      </div>
      <div className="shrink-0 text-right">{right}</div>
    </li>
  );
}

function SubmittedRow({ item, unit }) {
  const right = (
    <div className="flex flex-col items-end gap-1">
      <Badge tone="success" icon={IconCheckCircle}>Submitted</Badge>
      {item.late && <Badge tone="warning">Late</Badge>}
    </div>
  );
  if (unit === 'group') {
    return (
      <Row
        avatar={initials(item.name)}
        title={item.name}
        subtitle={
          <>
            Acknowledged by {item.ackedBy.name} · {formatDateTime(item.ackedAt)}
            <br />
            Members: {item.members.map((m) => m.name).join(', ')}
          </>
        }
        right={right}
      />
    );
  }
  return <Row avatar={initials(item.name)} title={item.name} subtitle={`${item.rollNo ? `${item.rollNo} · ` : ''}${formatDateTime(item.ackedAt)}`} right={right} />;
}

function PendingRow({ item, unit, overdue }) {
  const right = overdue ? <Badge tone="danger" icon={IconAlert}>Overdue</Badge> : <Badge tone="neutral" icon={IconClock}>Pending</Badge>;
  if (unit === 'group') {
    return (
      <Row
        avatar={initials(item.name)}
        title={item.name}
        subtitle={
          <>
            Leader: {item.leader.name}
            <br />
            Members: {item.members.map((m) => m.name).join(', ')}
          </>
        }
        right={right}
      />
    );
  }
  return <Row avatar={initials(item.name)} title={item.name} subtitle={item.rollNo} right={right} />;
}

export function SubmissionsPanel({ assignment, onClose }) {
  const { data, error, reload } = useAsync(() => api.assignments.getTracking(assignment.id), [assignment.id]);
  const [tab, setTab] = useState('submitted');
  const unit = assignment.submissionType === 'group' ? 'group' : 'student';
  const unitPlural = unit === 'group' ? 'groups' : 'students';

  const tabs = data
    ? [
        { id: 'submitted', label: 'Submitted', count: data.submitted },
        { id: 'pending', label: 'Pending', count: data.pending },
      ]
    : [];

  return (
    <Modal open onClose={onClose} variant="side" title="Submissions" description={assignment.title}>
      {error && !data ? (
        <InlineError message={error.message || 'Could not load submissions.'} onRetry={reload} />
      ) : !data ? (
        <div className="space-y-3 pt-2" aria-busy="true" aria-label="Loading submissions">
          <div className="h-16 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />
          {[0, 1, 2, 3].map((n) => <div key={n} className="h-12 rounded-lg bg-zinc-200/60 dark:bg-zinc-800/50 animate-pulse" />)}
        </div>
      ) : (
        <div className="pt-1">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
            <div className="flex items-end justify-between">
              <p className="text-2xl font-semibold tabular-nums">
                {data.submitted}
                <span className="text-base font-normal text-zinc-500 dark:text-zinc-400"> of {data.total} {unitPlural} submitted</span>
              </p>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">{data.percent}%</p>
            </div>
            <ProgressBar value={data.submitted} max={data.total} label="Submission progress" className="mt-3" />
          </div>

          <div role="tablist" aria-label="Submission status" className="mt-5 flex gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-800/70">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls="submissions-tabpanel"
                onClick={() => setTab(t.id)}
                className={`flex-1 h-9 rounded-md text-sm font-medium transition-colors ${tab === t.id ? 'bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
              >
                {t.label} ({t.count})
              </button>
            ))}
          </div>

          <div role="tabpanel" id="submissions-tabpanel" aria-labelledby={`tab-${tab}`} className="mt-2">
            {tab === 'submitted' ? (
              data.submittedList.length ? (
                <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {data.submittedList.map((item) => <SubmittedRow key={item.id} item={item} unit={data.unit} />)}
                </ul>
              ) : (
                <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">Nobody has submitted yet.</p>
              )
            ) : data.pendingList.length ? (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {data.pendingList.map((item) => <PendingRow key={item.id} item={item} unit={data.unit} overdue={assignment.isOverdue} />)}
              </ul>
            ) : (
              <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                {data.total === 0 ? 'There are no groups in this course yet.' : `Every ${unit} has submitted.`}
              </p>
            )}
          </div>

          {data.unit === 'group' && data.noGroupStudents.length > 0 && (
            <div className="mt-5 rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50 dark:bg-amber-950/30 p-4">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                Students without a group ({data.noGroupStudents.length})
              </p>
              <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">They cannot submit until they create or join a group.</p>
              <p className="mt-2 text-sm text-amber-900 dark:text-amber-200">{data.noGroupStudents.map((s) => s.name).join(', ')}</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
