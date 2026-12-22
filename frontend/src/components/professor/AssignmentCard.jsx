import React from 'react';
import { Badge } from '../common/Badge.jsx';
import { ProgressBar } from '../common/ProgressBar.jsx';
import { Button } from '../common/Button.jsx';
import { IconCheckCircle, IconClock, IconEdit, IconExternalLink, IconTrash, IconUsers } from '../common/Icons.jsx';
import { dueInfo, formatDateTime } from '../../utils/dates.js';

const DUE_TEXT = {
  overdue: 'text-rose-600 dark:text-rose-400',
  soon: 'text-amber-600 dark:text-amber-400',
  ok: 'text-zinc-500 dark:text-zinc-400',
};

export function AssignmentCard({ assignment, onEdit, onDelete, onViewSubmissions }) {
  const { tracking: t } = assignment;
  const due = dueInfo(assignment.deadline);
  const unitLabel = t.unit === 'group' ? 'groups' : 'students';
  const complete = t.total > 0 && t.submitted === t.total;

  let status;
  if (complete) status = <Badge tone="success" icon={IconCheckCircle}>All submitted</Badge>;
  else if (assignment.isOverdue) status = <Badge tone="danger">Past deadline</Badge>;
  else if (due.tone === 'soon') status = <Badge tone="warning">Due soon</Badge>;
  else status = <Badge tone="info">Open</Badge>;

  return (
    <article className={`rounded-2xl border bg-white dark:bg-[#121214] p-5 transition-shadow duration-200 hover:shadow-md ${assignment.isOverdue && !complete ? 'border-rose-200 dark:border-rose-900/70' : 'border-zinc-200 dark:border-zinc-800'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{assignment.title}</h3>
            {status}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone="neutral" icon={assignment.submissionType === 'group' ? IconUsers : undefined}>
              {assignment.submissionType === 'group' ? 'Group' : 'Individual'}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0 -mr-2 -mt-1">
          <button
            type="button"
            onClick={() => onEdit(assignment)}
            aria-label={`Edit ${assignment.title}`}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <IconEdit className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(assignment)}
            aria-label={`Delete ${assignment.title}`}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
          >
            <IconTrash className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-2">{assignment.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200">
          <IconClock className="w-4 h-4 text-zinc-400" />
          {formatDateTime(assignment.deadline)}
          <span className={`text-xs font-medium ${DUE_TEXT[due.tone]}`}>· {due.text}</span>
        </span>
        <a
          href={assignment.oneDriveLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-sky-700 dark:text-sky-400 hover:underline"
        >
          <IconExternalLink className="w-4 h-4" />
          OneDrive folder
        </a>
      </div>

      <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
        {t.total > 0 ? (
          <>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-medium text-zinc-800 dark:text-zinc-200 tabular-nums">
                {t.submitted} / {t.total} {unitLabel} submitted
              </span>
              <span className="text-zinc-500 dark:text-zinc-400 tabular-nums">{t.percent}%</span>
            </div>
            <ProgressBar value={t.submitted} max={t.total} label={`${assignment.title} submissions`} />
          </>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No groups yet. Students need to create groups before they can submit.
          </p>
        )}
        <Button
          variant="secondary"
          onClick={() => onViewSubmissions(assignment)}
          aria-label={`View submissions for ${assignment.title}`}
          className="mt-4 h-9 text-xs"
        >
          View submissions
        </Button>
      </div>
    </article>
  );
}
