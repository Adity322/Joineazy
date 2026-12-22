import React, { useState } from 'react';
import { api } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { Button } from '../common/Button.jsx';

export function GroupPanel({ courseId, onChange }) {
  const isStudent = useAuth().user.role === 'student';
  const toast = useToast();
  const [name, setName] = useState('');
  const { data, reload } = useAsync(async () => {
    const [all, mine] = await Promise.all([api.groups.listGroups(courseId), isStudent ? api.groups.getMyGroup(courseId) : null]);
    return { all, mine };
  }, [courseId]);
  if (!data) return null;
  const { all, mine } = data;

  const act = async (fn, message) => {
    try {
      await fn();
      toast.success(message);
      setName('');
      await Promise.all([reload(), onChange?.()]);
    } catch (err) {
      toast.error(err.fields?.name || err.message);
    }
  };

  return (
    <section id="group-panel" className="mt-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">All groups ({all.length})</h2>
        {mine && <p className="text-xs text-emerald-600">You are in {mine.name}</p>}
      </div>
      {!all.length && <p className="mt-3 text-sm text-zinc-500">No groups in this course yet.</p>}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {all.map((g) => (
          <li key={g.id} className={`flex flex-col gap-3 rounded-lg border p-3 ${mine?.id === g.id ? 'border-emerald-500' : 'border-zinc-200 dark:border-zinc-800'}`}>
            <div className="flex justify-between gap-2 text-sm">
              <h3 className="font-medium">{g.name}</h3>
              <span className="text-xs text-zinc-400">{g.members.length} {g.members.length === 1 ? 'member' : 'members'}</span>
            </div>
            <ul className="flex-1 space-y-1 text-xs">
              {g.members.map((m) => (
                <li key={m.id} className="flex justify-between gap-2">
                  <span>{m.name}</span>
                  {m.id === g.leader.id && <span className="rounded bg-amber-100 dark:bg-amber-950 px-1.5 text-amber-700 dark:text-amber-300">Leader</span>}
                </li>
              ))}
            </ul>
            {isStudent && !mine && (
              <Button variant="secondary" disabled={g.isFull} onClick={() => act(() => api.groups.joinGroup(g.id), `Joined ${g.name}.`)}>{g.isFull ? 'Full' : 'Join'}</Button>
            )}
          </li>
        ))}
      </ul>
      {isStudent && !mine && (
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => api.groups.createGroup(courseId, { name }), 'Group created. You are the leader.'); }}>
          <input aria-label="New group name" placeholder="New group name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-base sm:text-sm" />
          <Button type="submit">Create group</Button>
        </form>
      )}
    </section>
  );
}
