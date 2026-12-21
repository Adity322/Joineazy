import React, { useState, useMemo } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import {
  getDecember2026Grid,
  formatFullDate,
  isOverdue,
} from '../../utils/dateUtils.js';
import { IconExternalLink, IconCheckCircle } from '../common/Icons.jsx';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function StudentCalendar({ onOpenAssignment }) {
  const { assignments, currentUser } = useDashboard();
  const [selectedIso, setSelectedIso] = useState('2026-12-19');

  const cells = useMemo(() => getDecember2026Grid(), []);

  const byDate = useMemo(() => {
    const map = {};
    assignments.forEach((asg) => {
      if (!map[asg.dueDate]) map[asg.dueDate] = [];
      map[asg.dueDate].push(asg);
    });
    return map;
  }, [assignments]);

  const selectedItems = byDate[selectedIso] || [];

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-6 space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            December 2026 · Deadlines
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Select any date to inspect due deliverables and jump directly to submission.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Submitted
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Pending
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Overdue
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-zinc-200 dark:border-zinc-800 bg-[#F7F7F5] dark:bg-[#0B0B0C]">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center font-mono text-[10px] uppercase tracking-wider text-zinc-500"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((cell, idx) => {
              if (!cell) {
                return (
                  <div
                    key={`blank-${idx}`}
                    className="min-h-[76px] sm:min-h-[88px] border-b border-r border-zinc-100 dark:border-zinc-800/70 bg-zinc-50/40 dark:bg-zinc-950/30"
                  />
                );
              }

              const dayItems = byDate[cell.iso] || [];
              const isSelected = selectedIso === cell.iso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedIso(cell.iso)}
                  className={`min-h-[76px] sm:min-h-[88px] p-2 text-left border-b border-r border-zinc-100 dark:border-zinc-800/70 flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-zinc-900/[0.04] dark:bg-zinc-100/[0.06] ring-1 ring-inset ring-zinc-900 dark:ring-zinc-200'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        cell.isToday
                          ? 'px-1.5 py-0.5 rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
                          : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {dayItems.length > 0 && (
                      <span className="font-mono text-[10px] text-zinc-400">
                        {dayItems.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 w-full mt-1">
                    {dayItems.slice(0, 2).map((asg) => {
                      const sub = Boolean(asg.submissions[currentUser.id]);
                      const overdue = isOverdue(asg.dueDate, sub);
                      const dotClass = sub
                        ? 'bg-emerald-500'
                        : overdue
                        ? 'bg-red-500'
                        : 'bg-amber-500';
                      return (
                        <div
                          key={asg.id}
                          className="flex items-center gap-1 px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800/90 text-[10px] truncate text-zinc-700 dark:text-zinc-200"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
                          <span className="truncate font-mono">{asg.code}</span>
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="lg:col-span-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4 flex flex-col">
          <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Selected Date
            </div>
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {formatFullDate(selectedIso)}
            </div>
          </div>

          <div className="flex-1 py-4 space-y-3">
            {selectedItems.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                No deadlines scheduled on this day.
              </div>
            ) : (
              selectedItems.map((asg) => {
                const sub = asg.submissions[currentUser.id];
                const overdue = isOverdue(asg.dueDate, Boolean(sub));
                return (
                  <div
                    key={asg.id}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-zinc-500">{asg.code}</span>
                      {sub ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <IconCheckCircle className="w-3.5 h-3.5" /> Submitted
                        </span>
                      ) : overdue ? (
                        <span className="text-[11px] font-medium text-red-600 dark:text-red-400">
                          Overdue
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                          Pending
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {asg.title}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <a
                        href={asg.driveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                      >
                        Drive <IconExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onOpenAssignment(asg.id)}
                        className="text-[11px] font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-4"
                      >
                        Inspect →
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
