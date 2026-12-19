import React, { useState, useMemo, useEffect } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import {formatShortDate,formatFullDate,formatRelativeDue,formatTimestamp,isOverdue,} from '../../utils/dateUtils.js';
import {
  IconSearch,
  IconExternalLink,
  IconCheckCircle,
  IconClock,
  IconChevronDown,
  IconAlert,
  IconColumns,
  IconList,
} from '../common/Icons.jsx';
import { SubmissionModal } from './SubmissionModal.jsx';

export function StudentWorkspace({ selectedId, setSelectedId }) {
  const { assignments, currentUser, submitAssignment, getUserById } = useDashboard();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('due-asc');
  const [viewMode, setViewMode] = useState('split');
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const effectiveViewMode = isDesktop ? viewMode : 'split';
  const [submittingAssignment, setSubmittingAssignment] = useState(null);
  const [mobileOpenId, setMobileOpenId] = useState(null);
  const stats = useMemo(() => {
    const total = assignments.length;
    const submitted = assignments.filter((a) => Boolean(a.submissions[currentUser.id])).length;
    const overdue = assignments.filter((a) =>
      isOverdue(a.dueDate, Boolean(a.submissions[currentUser.id]))
    ).length;
    const pending = total - submitted;
    const pct = total > 0 ? Math.round((submitted / total) * 100) : 0;
    return { total, submitted, pending, overdue, pct };
  }, [assignments, currentUser.id]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments
      .filter((asg) => {
        const isSub = Boolean(asg.submissions[currentUser.id]);
        const overdue = isOverdue(asg.dueDate, isSub);
        if (statusFilter === 'submitted' && !isSub) return false;
        if (statusFilter === 'pending' && isSub) return false;
        if (statusFilter === 'overdue' && !overdue) return false;
        if (q) {
          const hay = `${asg.code} ${asg.title} ${asg.course} ${asg.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'due-asc') return a.dueDate.localeCompare(b.dueDate);
        if (sortBy === 'due-desc') return b.dueDate.localeCompare(a.dueDate);
        return a.title.localeCompare(b.title);
      });
  }, [assignments, currentUser.id, search, statusFilter, sortBy]);
  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filtered.some((a) => a.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId, setSelectedId]);
  useEffect(() => {
    const onKey = (e) => {
      if (
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.tagName === 'SELECT' ||
        submittingAssignment
      ) {
        return;
      }
      if (e.key === 'j' || e.key === 'k') {
        if (filtered.length === 0) return;
        const idx = filtered.findIndex((a) => a.id === selectedId);
        const nextIdx =
          e.key === 'j'
            ? Math.min(filtered.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        setSelectedId(filtered[nextIdx].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered, selectedId, setSelectedId, submittingAssignment]);

  const activeAssignment = filtered.find((a) => a.id === selectedId) || null;
  const activeSubmission = activeAssignment ? activeAssignment.submissions[currentUser.id] : null;
  const activeAuthor = activeAssignment ? getUserById(activeAssignment.createdBy) : null;

  const ringRadius = 20;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stats.pct / 100);

  const detailContent = activeAssignment ? (
    <>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
                    <span>{activeAssignment.code}</span>
                    <span>·</span>
                    <span>{activeAssignment.course}</span>
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                    {activeAssignment.title}
                  </h2>
                  <div className="text-xs text-zinc-500">
                    Assigned by <span className="text-zinc-700 dark:text-zinc-300 font-medium">{activeAuthor?.name}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                    Deadline
                  </div>
                  <div
                    className={`font-mono text-xs font-medium mt-0.5 tabular-nums ${
                      isOverdue(activeAssignment.dueDate, Boolean(activeSubmission))
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {formatFullDate(activeAssignment.dueDate)}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-2">
                  Brief & Deliverables
                </div>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {activeAssignment.description}
                </p>
              </div>

              {/* Drive Link Box */}
              <div className="rounded-lg bg-[#F7F7F5] dark:bg-[#0B0B0C] border border-zinc-200 dark:border-zinc-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                    External Submission Folder
                  </div>
                  <div className="text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate mt-0.5">
                    {activeAssignment.driveLink}
                  </div>
                </div>
                <a
                  href={activeAssignment.driveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#121214] text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 shrink-0 transition-colors"
                >
                  <span>Open Drive</span>
                  <IconExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              {activeSubmission ? (
                <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      <IconCheckCircle className="w-4 h-4" />
                      Verified Submission Receipt
                    </span>
                    <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {formatTimestamp(activeSubmission.submittedAt)}
                    </span>
                  </div>
                  {activeSubmission.note && (
                    <p className="text-xs text-emerald-900/80 dark:text-emerald-200/80">
                      Note: “{activeSubmission.note}”
                    </p>
                  )}
                </div>
              ) : (
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-zinc-100 dark:border-zinc-800">
                  <p className="text-xs text-zinc-500">
                    Upload your files to Drive first, then confirm your submission here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittingAssignment(activeAssignment)}
                    className="px-4 py-2 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors shrink-0"
                  >
                    Yes, I have submitted
                  </button>
                </div>
              )}
</>
  ) : null;

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-6 space-y-5 animate-fade-in">
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4 lg:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                <circle
                  cx="24"
                  cy="24"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  className="text-zinc-100 dark:text-zinc-800"
                />
                <circle
                  cx="24"
                  cy="24"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  className="text-emerald-600 dark:text-emerald-400 transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono text-[11px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {stats.pct}%
              </span>
            </div>

            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Overall Progress · {currentUser.rollNo}
              </div>
              <div className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                {stats.submitted} of {stats.total} submitted
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-zinc-100 dark:border-zinc-800">
            <div>
              <div className="text-[11px] text-zinc-500">Submitted</div>
              <div className="font-mono text-lg font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {stats.submitted}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-500">Pending</div>
              <div className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                {stats.pending}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-500">Overdue</div>
              <div className="font-mono text-lg font-semibold text-red-600 dark:text-red-400 tabular-nums">
                {stats.overdue}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4 h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-500 rounded-full"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
      </section>
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none sm:w-64">
            <IconSearch className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter assignments..."
              aria-label="Filter assignments"
              className="w-full pl-8 pr-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            />
          </div>

          <div className="inline-flex rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-0.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Pending' },
              { id: 'submitted', label: 'Submitted' },
              { id: 'overdue', label: 'Overdue' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort assignments"
            className="px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none"
          >
            <option value="due-asc">Due date (soonest)</option>
            <option value="due-desc">Due date (latest)</option>
            <option value="title">Title (A–Z)</option>
          </select>

          <div className="hidden lg:inline-flex rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`p-1.5 rounded ${
                viewMode === 'split'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
              title="Split Master-Detail view"
              aria-label="Split view"
            >
              <IconColumns className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded ${
                viewMode === 'list'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                  : 'text-zinc-400 hover:text-zinc-700'
              }`}
              title="Compact List view"
              aria-label="List view"
            >
              <IconList className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#121214] p-12 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {assignments.length === 0
              ? 'No assignments assigned yet'
              : 'No assignments match your current filter'}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {assignments.length === 0
              ? 'When your professors publish new work for you, it will appear here.'
              : 'Try clearing the search query or switching the status tab.'}
          </p>
          {assignments.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
              className="mt-4 px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : effectiveViewMode === 'list' ? (
        /* Compact List Mode */
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
          {filtered.map((asg) => {
            const sub = asg.submissions[currentUser.id];
            const overdue = isOverdue(asg.dueDate, Boolean(sub));
            return (
              <div
                key={asg.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-zinc-500">{asg.code}</span>
                    <span className="text-[11px] text-zinc-400">·</span>
                    <span className="text-[11px] text-zinc-500 truncate">{asg.course}</span>
                  </div>
                  <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {asg.title}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                    {asg.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      overdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-zinc-500'
                    }`}
                  >
                    Due {formatShortDate(asg.dueDate)}
                  </span>

                  <a
                    href={asg.driveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Drive <IconExternalLink className="w-3 h-3" />
                  </a>

                  {sub ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <IconCheckCircle className="w-3.5 h-3.5" /> Submitted
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSubmittingAssignment(asg)}
                      className="px-3 py-1.5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white"
                    >
                      Mark Submitted
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
            <div className="px-3.5 py-2 bg-[#F7F7F5] dark:bg-[#0B0B0C] flex items-center justify-between text-[11px] font-mono text-zinc-400">
              <span>{filtered.length} VISIBLE</span>
              <span className="hidden lg:inline">J / K to navigate</span>
            </div>
            {filtered.map((asg) => {
              const sub = Boolean(asg.submissions[currentUser.id]);
              const overdue = isOverdue(asg.dueDate, sub);
              const isSelected = activeAssignment?.id === asg.id;
              const open = isSelected && mobileOpenId === asg.id;

              return (
                <div key={asg.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(asg.id);
                    setMobileOpenId((prev) => (prev === asg.id ? null : asg.id));
                  }}
                  aria-expanded={open}
                  className={`w-full text-left p-3.5 transition-colors relative ${
                    open
                      ? 'bg-zinc-900/[0.04] dark:bg-zinc-100/[0.06]'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40'
                  } ${isSelected ? 'lg:bg-zinc-900/[0.04] dark:lg:bg-zinc-100/[0.06]' : ''}`}
                >
                  {isSelected && (
                    <span className={`absolute left-0 top-0 bottom-0 w-0.5 bg-zinc-900 dark:bg-zinc-100 ${open ? 'block' : 'hidden lg:block'}`} />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-zinc-500">{asg.code}</span>
                    {sub ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <IconCheckCircle className="w-3 h-3" /> Submitted
                      </span>
                    ) : overdue ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                        <IconAlert className="w-3 h-3" /> {formatRelativeDue(asg.dueDate, false)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        <IconClock className="w-3 h-3" /> {formatRelativeDue(asg.dueDate, false)}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-start justify-between gap-2">
                    <span className="text-[13px] font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                      {asg.title}
                    </span>
                    <IconChevronDown
                      className={`w-4 h-4 mt-0.5 shrink-0 text-zinc-400 lg:hidden transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="truncate">{asg.course}</span>
                    <span className="font-mono tabular-nums shrink-0 ml-2">
                      {formatShortDate(asg.dueDate)}
                    </span>
                  </div>
                </button>
                {open && (
                  <div className="lg:hidden border-t border-zinc-100 dark:border-zinc-800 bg-[#F7F7F5]/70 dark:bg-[#0B0B0C]/70 p-4 space-y-5 animate-fade-in">
                    {detailContent}
                  </div>
                )}
                </div>
              );
            })}
          </div>
          {activeAssignment && (
            <div className="hidden lg:block lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-5 lg:p-6 space-y-5 lg:sticky lg:top-20">
              {detailContent}
            </div>
          )}
        </div>
      )}
      {submittingAssignment && (
        <SubmissionModal
          assignment={submittingAssignment}
          onClose={() => setSubmittingAssignment(null)}
          onConfirm={(id, note) => {
            submitAssignment(id, note);
            setSubmittingAssignment(null);
          }}
        />
      )}
    </div>
  );
}