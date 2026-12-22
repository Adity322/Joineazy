import React from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { InlineError } from '../components/common/EmptyState.jsx';
import { formatDateTime } from '../utils/dates.js';

const TITLES = { matrix: 'Class matrix', deadlines: 'Deadlines', activity: 'Activity ledger' };
const card = 'rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214]';
const MARK = { acknowledged: ['✓ Done', 'text-emerald-600'], pending: ['Pending', 'text-amber-600'], overdue: ['Overdue', 'text-red-600'], 'no-group': ['No group', 'text-zinc-500'] };

function Matrix({ courses }) {
  return courses.map((c) => (
    <section key={c.id} className={`${card} overflow-x-auto`}>
      <h2 className="p-4 font-semibold">{c.code} {c.name}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-zinc-500">
            <th className="px-4 py-2 font-medium">Student</th>
            {c.assignments.map((a) => <th key={a.id} className="px-4 py-2 font-medium min-w-[140px]">{a.title}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {c.rows.map((r) => (
            <tr key={r.id}>
              <th scope="row" className="px-4 py-2.5 text-left font-medium whitespace-nowrap">{r.name}</th>
              {r.cells.map((s, i) => {
                const [text, tone] = s ? MARK[s.state] : ['Not assigned', 'text-zinc-400'];
                return <td key={c.assignments[i].id} className={`px-4 py-2.5 ${tone}`}>{text}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  ));
}

function List({ items, empty }) {
  if (!items.length) return <p className={`${card} p-10 text-center text-sm text-zinc-500`}>{empty}</p>;
  return (
    <ul className={`${card} divide-y divide-zinc-100 dark:divide-zinc-800`}>
      {items.map((i) => (
        <li key={i.key}>
          <Link to={i.to} className="flex flex-wrap justify-between gap-2 p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
            <span className="text-sm font-medium">{i.title}</span>
            <span className={`text-xs ${i.tone || 'text-zinc-500'}`}>{i.meta}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function OverviewPage({ view }) {
  const { user } = useAuth();
  const { data, error, reload } = useAsync(() => api.assignments.overview(), [view]);
  const to = (c) => `/${user.role}/courses/${c.id}`;
  let body = <div className="h-48 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" aria-busy="true" />;

  if (error && !data) body = <InlineError message={error.message} onRetry={reload} />;
  else if (data && view === 'matrix') body = <Matrix courses={data} />;
  else if (data && view === 'deadlines') {
    const items = data
      .flatMap((c) => c.assignments.map((a, i) => ({ c, a, s: c.rows[0].cells[i] })))
      .sort((x, y) => new Date(x.a.deadline) - new Date(y.a.deadline))
      .map(({ c, a, s }) => ({ key: a.id, to: to(c), title: `${c.code}: ${a.title}`, meta: `${MARK[s.state][0]}, due ${formatDateTime(a.deadline)}`, tone: MARK[s.state][1] }));
    body = <List items={items} empty="No deadlines yet." />;
  } else if (data) {
    const events = new Map(); // one entry per acknowledgement, so group work is not repeated per member
    data.forEach((c) => c.rows.forEach((r) => r.cells.forEach((s, i) => {
      if (s?.state !== 'acknowledged') return;
      const a = c.assignments[i];
      events.set(`${a.id}-${s.group?.id || r.id}`, { at: s.ackedAt, to: to(c), title: `${s.ackedBy.name} acknowledged ${a.title}`, meta: `${c.code}, ${formatDateTime(s.ackedAt)}` });
    })));
    const items = [...events].map(([key, e]) => ({ key, ...e })).sort((x, y) => new Date(y.at) - new Date(x.at));
    body = <List items={items} empty="No submissions yet." />;
  }

  return (
    <AppShell>
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{TITLES[view]}</h1>
      <div className="mt-6 space-y-5">{body}</div>
    </AppShell>
  );
}
