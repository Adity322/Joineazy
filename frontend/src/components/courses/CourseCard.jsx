import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge.jsx';
import { ProgressBar } from '../common/ProgressBar.jsx';
import { IconAlert, IconBook, IconUsers } from '../common/Icons.jsx';
import { accentFor } from './courseTheme.js';

export function CourseCard({ course, role, to }) {
  const accent = accentFor(course.accent);
  const isStudent = role === 'student';
  return (
    <Link
      to={to}
      aria-label={`${course.code} ${course.name}`}
      className="group relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-zinc-300 dark:hover:border-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/40 dark:focus-visible:ring-zinc-100/50"
    >
      <div className={`h-1.5 ${accent.bar}`} />
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-start justify-between gap-3">
          <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-semibold ${accent.chip}`}>{course.code}</span>
          {isStudent && course.overdueCount > 0 && (
            <Badge tone="danger" icon={IconAlert}>{course.overdueCount} overdue</Badge>
          )}
        </div>
        <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{course.name}</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2">{course.description}</p>
        {isStudent && course.professor && (
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{course.professor.name}</p>
        )}

        <div className="mt-auto pt-5">
          {isStudent ? (
            course.assignmentCount > 0 ? (
              <>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    {course.completedCount} of {course.assignmentCount} done
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {Math.round((course.completedCount / course.assignmentCount) * 100)}%
                  </span>
                </div>
                <ProgressBar value={course.completedCount} max={course.assignmentCount} label={`${course.name} completion`} />
              </>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">No assignments yet</p>
            )
          ) : (
            <div className="flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <IconBook className="w-3.5 h-3.5 text-zinc-400" />
                {course.assignmentCount} {course.assignmentCount === 1 ? 'assignment' : 'assignments'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconUsers className="w-3.5 h-3.5 text-zinc-400" />
                {course.studentCount} students
              </span>
            </div>
          )}
          <p className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Open assignments <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

export function CourseCardSkeleton() {
  return <div className="h-52 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />;
}
