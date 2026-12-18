import React from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { formatTimestamp } from '../../utils/dateUtils.js';
import { IconCheckCircle, IconPlus, IconEdit, IconTrash } from './Icons.jsx';

export function ActivityLedger() {
  const { activities, getUserById } = useDashboard();

  const iconMap = {
    submission: {
      icon: IconCheckCircle,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900',
    },
    created: {
      icon: IconPlus,
      color: 'text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700',
    },
    updated: {
      icon: IconEdit,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900',
    },
    deleted: {
      icon: IconTrash,
      color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900',
    },
  };

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-6 animate-fade-in">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Activity Ledger
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Chronological audit log scoped to your visible assignments.
          </p>
        </div>
        <span className="font-mono text-xs text-zinc-500 tabular-nums">
          {activities.length} {activities.length === 1 ? 'event' : 'events'}
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#121214] p-12 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">No recorded activity yet</p>
          <p className="text-xs text-zinc-500 mt-1">
            Submissions and assignment changes will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
          {activities.map((item) => {
            const actor = getUserById(item.actorId);
            const meta = iconMap[item.type] || iconMap.created;
            const Icon = meta.icon;

            return (
              <div
                key={item.id}
                className="px-4 py-3.5 flex items-start justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`mt-0.5 w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${meta.color}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs text-zinc-900 dark:text-zinc-100 leading-snug">
                      <span className="font-medium">{actor?.name || 'System'}</span>{' '}
                      <span className="text-zinc-600 dark:text-zinc-400">{item.summary}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                      <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {item.assignmentCode}
                      </span>
                      <span>{actor?.role === 'admin' ? 'Professor' : 'Student'}</span>
                    </div>
                  </div>
                </div>
                <time className="text-[11px] font-mono text-zinc-400 shrink-0 tabular-nums">
                  {formatTimestamp(item.timestamp)}
                </time>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
