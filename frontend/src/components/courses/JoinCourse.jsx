import React, { useState } from 'react';
import { api } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Button } from '../common/Button.jsx';

export function JoinCourse({ onJoined }) {
  const toast = useToast();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const join = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const course = await api.courses.joinCourse(code);
      toast.success(`Joined ${course.code} ${course.name}.`);
      setCode('');
      // The sidebar has no course list, so only this page needs refreshing.
      await onJoined();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <form onSubmit={join} className="mt-6">
      <div className="flex flex-wrap gap-2">
        <input aria-label="Course code" placeholder="Course code, e.g. CS301" value={code} onChange={(e) => setCode(e.target.value)} className="h-11 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/60 text-base sm:text-sm" />
        <Button type="submit" loading={busy}>Join course</Button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
    </form>
  );
}
