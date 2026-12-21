import React from 'react';

export function SkeletonLoader() {
  return (
    <div className="p-4 lg:p-6 space-y-5 animate-pulse" aria-busy="true" aria-label="Loading workspace">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 rounded-xl bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 p-4 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-6 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-lg bg-zinc-100 dark:bg-zinc-800/70" />
          ))}
        </div>
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
          <div className="h-4 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-7 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-20 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
          <div className="h-32 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
        </div>
      </div>
    </div>
  );
}
