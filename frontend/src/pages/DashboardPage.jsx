import React, { useCallback, useEffect, useState } from 'react';
import { ApiError, api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Button } from '../components/common/Button.jsx';

// Temporary landing for both roles. Step 4 replaces the plain list below with
// the full course-card dashboard and per-course assignment pages.
export function DashboardPage() {
  const { user, expireSession } = useAuth();
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    setCourses(null);
    try {
      setCourses(await api.courses.listMyCourses());
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        expireSession(err.message);
        return;
      }
      setError(err.message || 'Could not load your courses.');
    }
  }, [expireSession]);

  useEffect(() => {
    load();
  }, [load]);

  const isProfessor = user.role === 'professor';

  return (
    <AppShell>
      <h1 className="text-2xl font-semibold tracking-tight">
        {isProfessor ? 'Courses you teach' : 'Your courses this semester'}
      </h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Signed in as {user.name}. Course cards and assignments arrive in the next step.
      </p>

      <div className="mt-6">
        {error ? (
          <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-5 text-sm text-rose-700 dark:text-rose-300">
            <p>{error}</p>
            <Button variant="secondary" onClick={load} className="mt-3 h-9">Try again</Button>
          </div>
        ) : courses === null ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-28 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No courses yet.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <li key={c.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-5">
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">{c.code}</p>
                <p className="mt-1 font-semibold">{c.name}</p>
                <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                  {c.assignmentCount} assignments · {c.studentCount} students
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
