import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { InlineError } from '../components/common/EmptyState.jsx';
import { ProgressBar } from '../components/common/ProgressBar.jsx';
import { IconArrowLeft } from '../components/common/Icons.jsx';
import { CourseWorkspace, GroupPanel, StudentActions } from '../components/courses/CourseWorkspace.jsx';
import { accentFor } from '../components/courses/courseTheme.js';

export function StudentCoursePage() {
  const { courseId } = useParams();
  const { data: course, error, reload } = useAsync(async () => {
    const [course, assignments] = await Promise.all([api.courses.getCourse(courseId), api.assignments.listAssignments(courseId)]);
    return { ...course, assignments };
  }, [courseId]);

  return (
    <AppShell>
      <Link to="/student" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors">
        <IconArrowLeft />
        All courses
      </Link>
      <div className="mt-4">
        {error && !course ? (
          <InlineError message={error.status === 403 || error.status === 404 ? 'This course does not exist or you are not enrolled in it.' : error.message} onRetry={error.status === 403 || error.status === 404 ? undefined : reload} />
        ) : !course ? (
          <div className="h-24 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" aria-busy="true" />
        ) : (
          <>
            <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-semibold ${accentFor(course.accent).chip}`}>{course.code}</span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">{course.name}</h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{course.professor?.name}</p>
            <div className="mt-6 max-w-md rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4">
              <p className="text-sm font-medium">{course.completedCount} of {course.assignmentCount} assignments done</p>
              <ProgressBar value={course.completedCount} max={course.assignmentCount} label="Course completion" className="mt-3" />
            </div>
            {course.assignments.length ? (
              <CourseWorkspace assignments={course.assignments} renderActions={(a) => <StudentActions key={a.id} assignment={a} onChange={reload} />} />
            ) : (
              <p className="mt-6 text-sm text-zinc-500">No assignments yet. New work from your professor appears here.</p>
            )}
            <GroupPanel courseId={courseId} onChange={reload} />
          </>
        )}
      </div>
    </AppShell>
  );
}
