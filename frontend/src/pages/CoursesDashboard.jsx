import React, { useMemo, useState } from 'react';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { homePathFor } from '../utils/routes.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { CourseCard, CourseCardSkeleton } from '../components/courses/CourseCard.jsx';
import { JoinCourse } from '../components/courses/JoinCourse.jsx';
import { CourseFormDialog } from '../components/courses/CourseFormDialog.jsx';
import { Button } from '../components/common/Button.jsx';
import { EmptyState, InlineError } from '../components/common/EmptyState.jsx';
import { IconBook, IconPlus } from '../components/common/Icons.jsx';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function Stat({ label, value, tone = '' }) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] px-4 py-5 sm:px-6 sm:py-7">
      <p className="text-sm sm:text-base font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className={`mt-2 text-4xl sm:text-5xl font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}

export function CoursesDashboard() {
  const { user } = useAuth();
  const isProfessor = user.role === 'professor';
  const { data: courses, error, reload } = useAsync(() => api.courses.listMyCourses(), []);
  const [creating, setCreating] = useState(false);

  const stats = useMemo(() => {
    if (!courses) return [];
    const sum = (key) => courses.reduce((n, c) => n + (c[key] || 0), 0);
    return isProfessor
      ? [
          { label: 'Courses', value: courses.length },
          { label: 'Assignments', value: sum('assignmentCount') },
          { label: 'Student enrolments', value: sum('studentCount') },
        ]
      : [
          { label: 'Courses', value: courses.length },
          { label: 'To do', value: sum('pendingCount') },
          { label: 'Overdue', value: sum('overdueCount'), tone: sum('overdueCount') ? 'text-rose-600 dark:text-rose-400' : '' },
        ];
  }, [courses, isProfessor]);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {greeting()}, {user.name.replace(/^(Dr|Prof)\.?\s+/i, '').split(' ')[0]}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight">
            {isProfessor ? 'Courses you teach' : 'Your courses this semester'}
          </h1>
        </div>
        {isProfessor && (
          <Button onClick={() => setCreating(true)} className="self-start sm:self-auto">
            <IconPlus className="w-4 h-4" />
            New course
          </Button>
        )}
      </div>

      {courses && courses.length > 0 && (
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
          {stats.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </div>
      )}

      {!isProfessor && <JoinCourse onJoined={reload} />}

      <div className="mt-8">
        {error && !courses ? (
          <InlineError message={error.message || 'Could not load your courses.'} onRetry={reload} />
        ) : !courses ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading courses">
            {[0, 1, 2].map((n) => <CourseCardSkeleton key={n} />)}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState
            icon={IconBook}
            title={isProfessor ? 'You are not teaching any courses yet' : 'You are not enrolled in any courses'}
            description={isProfessor ? 'Create your first course to start adding assignments.' : 'Enter a course code from your professor to join your first course.'}
            action={isProfessor && <Button onClick={() => setCreating(true)}><IconPlus className="w-4 h-4" />Create a course</Button>}
          />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <li key={c.id} className="flex flex-col">
                <CourseCard course={c} role={user.role} to={`${homePathFor(user.role)}/courses/${c.id}`} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <CourseFormDialog
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={() => {
          setCreating(false);
          reload();
        }}
      />
    </AppShell>
  );
}
