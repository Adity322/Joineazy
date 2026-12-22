import React from 'react';

export function MetricCard({ label, value, tone = '' }) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-3 sm:p-4">
      <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 break-words">{label}</p>
      <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}
