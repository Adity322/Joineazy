import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useToast } from '../context/ToastContext.jsx';
import { AppShell } from '../components/layout/AppShell.jsx';
import { AssignmentCard } from '../components/professor/AssignmentCard.jsx';
import { AssignmentFormDialog } from '../components/professor/AssignmentFormDialog.jsx';
import { SubmissionsPanel } from '../components/professor/SubmissionsPanel.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { Button } from '../components/common/Button.jsx';
import { EmptyState, InlineError } from '../components/common/EmptyState.jsx';
import { IconArrowLeft, IconBook, IconPlus, IconSearch } from '../components/common/Icons.jsx';
import { accentFor } from '../components/courses/courseTheme.js';

const selectClass =
  'h-11 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/60 text-base sm:text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/15 focus:border-zinc-900 dark:focus:border-zinc-100 transition-colors';

const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past deadline' },
  { value: 'complete', label: 'All submitted' },
];
const TYPE_FILTERS = [
  { value: 'all', label: 'All types' },
  { value: 'individual', label: 'Individual' },
  { value: 'group', label: 'Group' },
];

function matches(a, { q, status, type }) {
  if (q && !a.title.toLowerCase().includes(q.trim().toLowerCase())) return false;
  if (type !== 'all' && a.submissionType !== type) return false;
  if (status === 'upcoming') return !a.isOverdue;
  if (status === 'past') return a.isOverdue;
  if (status === 'complete') return a.tracking.total > 0 && a.tracking.submitted === a.tracking.total;
  return true;
}

// Upcoming deadlines first (soonest on top), then past ones (most recent first).
function order(list) {
  const upcoming = list.filter((a) => !a.isOverdue).sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  const past = list.filter((a) => a.isOverdue).sort((a, b) => new Date(b.deadline) - new Date(a.deadline));
  return [...upcoming, ...past];
}

function Stat({ label, value, tone = '' }) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] px-4 py-3">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className={`mt-0.5 text-2xl font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}

export function ProfessorCoursePage() {
  const { courseId } = useParams();
  const toast = useToast();
  const { data, error, reload } = useAsync(async () => {
    const [course, assignments] = await Promise.all([api.courses.getCourse(courseId), api.assignments.listAssignments(courseId)]);
    return { course, assignments };
  }, [courseId]);

  const [filters, setFilters] = useState({ q: '', status: 'all', type: 'all' });
  const [formState, setFormState] = useState(null); // { mode, assignment? }
  const [panelId, setPanelId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const assignments = data?.assignments;
  const visible = useMemo(() => (assignments ? order(assignments.filter((a) => matches(a, filters))) : []), [assignments, filters]);
  const filtersActive = filters.q !== '' || filters.status !== 'all' || filters.type !== 'all';
  const panelAssignment = assignments?.find((a) => a.id === panelId) || null;

  const stats = useMemo(() => {
    if (!assignments) return null;
    const withTotals = assignments.filter((a) => a.tracking.total > 0);
    const avg = withTotals.length ? Math.round(withTotals.reduce((n, a) => n + a.tracking.percent, 0) / withTotals.length) : 0;
    const followUp = assignments.filter((a) => a.isOverdue && a.tracking.pending > 0).length;
    return { count: assignments.length, avg, followUp };
  }, [assignments]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.assignments.deleteAssignment(deleteTarget.id);
      toast.success(`Deleted “${deleteTarget.title}”.`);
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      toast.error(err.message || 'Could not delete the assignment.');
    } finally {
      setDeleting(false);
    }
  };

  if (error && !data) {
    return (
      <AppShell>
        <Link to="/professor" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"><IconArrowLeft />All courses</Link>
        <div className="mt-6">
          <InlineError message={error.status === 403 || error.status === 404 ? 'This course does not exist or you do not teach it.' : error.message} onRetry={error.status === 403 || error.status === 404 ? undefined : reload} />
        </div>
      </AppShell>
    );
  }

  const course = data?.course;
  const accent = course ? accentFor(course.accent) : null;

  return (
    <AppShell>
      <Link to="/professor" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors">
        <IconArrowLeft />
        All courses
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          {course ? (
            <>
              <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-semibold ${accent.chip}`}>{course.code}</span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">{course.name}</h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{course.studentCount} students enrolled</p>
            </>
          ) : (
            <div className="space-y-2" aria-busy="true"><div className="h-5 w-16 rounded bg-zinc-200 dark:bg-zinc-800 animate-pulse" /><div className="h-8 w-64 rounded bg-zinc-200 dark:bg-zinc-800 animate-pulse" /></div>
          )}
        </div>
        <Button onClick={() => setFormState({ mode: 'create' })} disabled={!course} className="self-start sm:self-auto">
          <IconPlus className="w-4 h-4" />
          New assignment
        </Button>
      </div>

      {stats && (
        <div className="mt-6 grid grid-cols-3 gap-3 max-w-xl">
          <Stat label="Assignments" value={stats.count} />
          <Stat label="Avg. submitted" value={`${stats.avg}%`} />
          <Stat label="Need follow-up" value={stats.followUp} tone={stats.followUp ? 'text-rose-600 dark:text-rose-400' : ''} />
        </div>
      )}

      {assignments && assignments.length > 0 && (
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <input
              type="search"
              aria-label="Search assignments"
              placeholder="Search assignments"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              className={`${selectClass} w-full pl-10`}
            />
          </div>
          <select aria-label="Filter by status" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className={selectClass}>
            {STATUS_FILTERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select aria-label="Filter by submission type" value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))} className={selectClass}>
            {TYPE_FILTERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      )}

      <div className="mt-6">
        {!assignments ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading assignments">
            {[0, 1, 2].map((n) => <div key={n} className="h-48 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />)}
          </div>
        ) : assignments.length === 0 ? (
          <EmptyState
            icon={IconBook}
            title="No assignments yet"
            description="Create the first assignment for this course. Students see it as soon as you save."
            action={<Button onClick={() => setFormState({ mode: 'create' })}><IconPlus className="w-4 h-4" />New assignment</Button>}
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={IconSearch}
            title="No assignments match your filters"
            action={<Button variant="secondary" onClick={() => setFilters({ q: '', status: 'all', type: 'all' })}>Clear filters</Button>}
          />
        ) : (
          <>
            {filtersActive && (
              <p className="mb-3 text-sm text-zinc-500 dark:text-zinc-400">Showing {visible.length} of {assignments.length}</p>
            )}
            <div className="space-y-4">
              {visible.map((a) => (
                <AssignmentCard
                  key={a.id}
                  assignment={a}
                  onEdit={(x) => setFormState({ mode: 'edit', assignment: x })}
                  onDelete={setDeleteTarget}
                  onViewSubmissions={(x) => setPanelId(x.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <AssignmentFormDialog
        open={Boolean(formState)}
        mode={formState?.mode}
        courseId={courseId}
        assignment={formState?.assignment}
        onClose={() => setFormState(null)}
        onSaved={() => {
          setFormState(null);
          reload();
        }}
      />
      {panelAssignment && <SubmissionsPanel assignment={panelAssignment} onClose={() => setPanelId(null)} />}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete assignment?"
        message={
          deleteTarget
            ? `“${deleteTarget.title}” will be removed${deleteTarget.tracking.submitted > 0 ? ` along with ${deleteTarget.tracking.submitted} recorded submission${deleteTarget.tracking.submitted === 1 ? '' : 's'}` : ''}. This cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
