import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { DEFAULT_AVATARS } from '../../data/defaultAvatars.js';

export function Avatar({ user, size = 'w-8 h-8', textSize = 'text-[11px]', rounded = 'rounded-md' }) {
  const { avatars } = useDashboard();
  const [failed, setFailed] = useState(false);
  const src = user ? avatars[user.id] || DEFAULT_AVATARS[user.id] : null;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`${user.name} profile`}
        onError={() => setFailed(true)}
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