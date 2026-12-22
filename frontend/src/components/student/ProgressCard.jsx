import React from 'react';

// Ring, counts and bar, as in the Round 1 student view.
export function ProgressCard({ course }) {
  const { completedCount: done, assignmentCount: total, pendingCount, overdueCount } = course;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const r = 20;
  const length = 2 * Math.PI * r;
  return (
    <section className="mt-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <svg className="absolute inset-0 w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true" fill="none" strokeWidth="3.5">
              <circle cx="24" cy="24" r={r} stroke="currentColor" className="text-zinc-100 dark:text-zinc-800" />
              {done > 0 && <circle cx="24" cy="24" r={r} stroke="currentColor" strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - pct / 100)} className="text-emerald-600" />}
            </svg>
            <span className="text-[11px] font-semibold">{pct}%</span>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Overall progress</p>
            <p className="font-semibold">{done} of {total} assignments done</p>
          </div>
        </div>
        <dl className="flex gap-6">
          {[['Submitted', done, 'text-emerald-600'], ['Pending', pendingCount, ''], ['Overdue', overdueCount, 'text-red-600']].map(([name, value, tone]) => (
            <div key={name}>
              <dt className="text-[11px] text-zinc-500">{name}</dt>
              <dd className={`text-lg font-semibold ${tone}`}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div role="progressbar" aria-label="Course completion" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
      </div>
    </section>
  );
}
