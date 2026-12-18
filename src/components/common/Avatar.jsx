import React from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
export function Avatar({ user, size = 'w-8 h-8', textSize = 'text-[11px]', rounded = 'rounded-md' }) {
  const { avatars } = useDashboard();
  const src = user ? avatars[user.id] : null;

  if (src) {
    return (
      <img
        src={src}
        alt={`${user.name} profile`}
        className={`${size} ${rounded} object-cover border border-zinc-200 dark:border-zinc-700 shrink-0`}
      />
    );
  }

  return (
    <span
      className={`${size} ${rounded} ${textSize} bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-mono font-medium text-zinc-700 dark:text-zinc-200 shrink-0`}
    >
      {user?.initials}
    </span>
  );
}