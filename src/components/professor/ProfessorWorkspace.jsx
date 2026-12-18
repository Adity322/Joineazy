import React, { useState, useMemo, useEffect } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import {
  formatShortDate,
  formatFullDate,
  formatTimestamp,
} from '../../utils/dateUtils.js';
import { copyToClipboard } from '../../utils/exportUtils.js';
import {
  IconSearch,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCopy,
  IconExternalLink,
  IconCheckCircle,
  IconClock,
} from '../common/Icons.jsx';
import { DeleteDialog } from './DeleteDialog.jsx';

export function ProfessorWorkspace({
  selectedId,
  setSelectedId,
  onOpenCreate,
  onOpenEdit,
}) {
  const {
    assignments,
    students,
    duplicateAssignment,
    deleteAssignment,
    addToast,
  } = useDashboard();

  const [search, setSearch] = useState('');
  const [rosterFilter, setRosterFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Aggregate professor metrics
  const metrics = useMemo(() => {
    let totalSlots = 0;
    let totalSubmitted = 0;
    assignments.forEach((asg) => {
      totalSlots += asg.assignedTo.length;
      asg.assignedTo.forEach((sid) => {
        if (asg.submissions[sid]) totalSubmitted += 1;
      });
    });
    const avgRate = totalSlots > 0 ? Math.round((totalSubmitted / totalSlots) * 100) : 0;
    return {
      published: assignments.length,
      totalSubmitted,
      pending: totalSlots - totalSubmitted,
      avgRate,
    };
  }, [assignments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((asg) => {
      if (!q) return true;
      return `${asg.code} ${asg.title} ${asg.course}`.toLowerCase().includes(q);
    });
  }, [assignments, search]);

  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filtered.some((a) => a.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId, setSelectedId]);

  const activeAssignment = filtered.find((a) => a.id === selectedId) || null;

  const roster = useMemo(() => {
    if (!activeAssignment) return [];
    return activeAssignment.assignedTo
      .map((sid) => {
        const student = students.find((s) => s.id === sid);
        if (!student) return null;
        return {
          student,
          submission: activeAssignment.submissions[sid] || null,
        };
      })
      .filter(Boolean);
  }, [activeAssignment, students]);

  const filteredRoster = useMemo(() => {
    if (rosterFilter === 'submitted') return roster.filter((r) => Boolean(r.submission));
    if (rosterFilter === 'pending') return roster.filter((r) => !r.submission);
    return roster;
  }, [roster, rosterFilter]);

  const submittedCount = roster.filter((r) => Boolean(r.submission)).length;
  const completionPct = roster.length > 0 ? Math.round((submittedCount / roster.length) * 100) : 0;

  const handleCopyPendingEmails = async () => {
    const pendingEmails = roster
      .filter((r) => !r.submission)
      .map((r) => r.student.email);
    if (pendingEmails.length === 0) {
      addToast('All assigned students have already submitted.');
      return;
    }
    await copyToClipboard(pendingEmails.join(', '));
    addToast(`Copied ${pendingEmails.length} pending student email(s).`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-6 space-y-5 animate-fade-in">
      {/* Compact Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Published
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
            {metrics.published}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Class Avg Rate
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {metrics.avgRate}%
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Submissions
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
            {metrics.totalSubmitted}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Awaiting Turn-In
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
            {metrics.pending}
          </div>
        </div>
      </section>

      {/* Empty State */}
      {assignments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#121214] p-12 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            You have not created any assignments yet
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Publish your first assignment and assign it to all students or a specific subset.
          </p>
          <button
            type="button"
            onClick={onOpenCreate}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium"
          >
            <IconPlus className="w-3.5 h-3.5" /> Create Assignment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Master Column: Professor's Assignments */}
          <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] overflow-hidden">
            <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-[#F7F7F5] dark:bg-[#0B0B0C]">
              <div className="relative">
                <IconSearch className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your assignments..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400"
                />
              </div>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-xs text-zinc-500">
                  No assignments match "{search}".
                </div>
              ) : (
                filtered.map((asg) => {
                  const total = asg.assignedTo.length;
                  const done = asg.assignedTo.filter((sid) => Boolean(asg.submissions[sid])).length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  const isSelected = activeAssignment?.id === asg.id;

                  return (
                    <div
                      key={asg.id}
                      onClick={() => setSelectedId(asg.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(asg.id);
                        }
                      }}
                      className={`group p-3.5 cursor-pointer transition-colors relative ${
                        isSelected
                          ? 'bg-zinc-900/[0.04] dark:bg-zinc-100/[0.06]'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-zinc-900 dark:bg-zinc-100" />
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-zinc-500">{asg.code}</span>
                        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenEdit(asg);
                            }}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                            title="Edit"
                            aria-label={`Edit ${asg.title}`}
                          >
                            <IconEdit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const id = duplicateAssignment(asg);
                              if (id) setSelectedId(id);
                            }}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                            title="Duplicate"
                            aria-label={`Duplicate ${asg.title}`}
                          >
                            <IconCopy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(asg);
                            }}
                            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950/60 text-zinc-500 hover:text-red-600"
                            title="Delete"
                            aria-label={`Delete ${asg.title}`}
                          >
                            <IconTrash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-1 text-[13px] font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                        {asg.title}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500 font-mono tabular-nums">
                        <span>Due {formatShortDate(asg.dueDate)}</span>
                        <span>
                          {done}/{total} ({pct}%)
                        </span>
                      </div>

                      <div className="mt-1.5 h-1 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Detail Column: Submission Tracker */}
          {activeAssignment && (
            <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-5 lg:p-6 space-y-5 lg:sticky lg:top-20">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
                    <span>{activeAssignment.code}</span>
                    <span>·</span>
                    <span>Due {formatFullDate(activeAssignment.dueDate)}</span>
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                    {activeAssignment.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenEdit(activeAssignment)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    <IconEdit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(activeAssignment)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <IconTrash className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {activeAssignment.description}
              </p>

              {/* Completion Progress Card */}
              <div className="rounded-lg bg-[#F7F7F5] dark:bg-[#0B0B0C] border border-zinc-200 dark:border-zinc-800 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    Class Completion Rate
                  </span>
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {submittedCount} of {roster.length} submitted ({completionPct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <a
                    href={activeAssignment.driveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white underline underline-offset-4"
                  >
                    <span>Open Drive Folder</span>
                    <IconExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPendingEmails}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#121214] text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    <IconCopy className="w-3 h-3" />
                    <span>Copy Pending Emails</span>
                  </button>
                </div>
              </div>

              {/* Per-Student Roster */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Student Submissions ({roster.length})
                  </h3>
                  <div className="inline-flex rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-[11px]">
                    {['all', 'submitted', 'pending'].map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setRosterFilter(tab)}
                        className={`px-2 py-0.5 rounded capitalize ${
                          rosterFilter === tab
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium'
                            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
                  {filteredRoster.length === 0 ? (
                    <div className="p-6 text-center text-xs text-zinc-500">
                      No students in this status bucket.
                    </div>
                  ) : (
                    filteredRoster.map(({ student, submission }) => (
                      <div
                        key={student.id}
                        className="px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-mono text-[10px] font-medium text-zinc-700 dark:text-zinc-300 shrink-0 mt-0.5">
                            {student.initials}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                              {student.name}{' '}
                              <span className="font-mono text-[10px] text-zinc-400 font-normal">
                                {student.rollNo}
                              </span>
                            </div>
                            {submission?.note ? (
                              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                                “{submission.note}”
                              </p>
                            ) : (
                              <p className="text-[11px] text-zinc-400 mt-0.5">{student.email}</p>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          {submission ? (
                            <div className="text-right">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                                <IconCheckCircle className="w-3 h-3" /> Submitted
                              </span>
                              <div className="font-mono text-[10px] text-zinc-400 mt-0.5 tabular-nums">
                                {formatTimestamp(submission.submittedAt)}
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[11px] text-zinc-600 dark:text-zinc-400">
                              <IconClock className="w-3 h-3" /> Not Submitted
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        assignment={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={(id) => {
          deleteAssignment(id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
