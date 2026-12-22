import React from 'react';

export function Logo({ className = '', light = false }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${light ? 'bg-white text-zinc-900' : 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'}`}>
        J
      </div>
      <span className={`text-base font-semibold tracking-tight ${light ? 'text-white' : 'text-zinc-900 dark:text-zinc-100'}`}>
        Joineazy
      </span>
    </div>
  );
}
