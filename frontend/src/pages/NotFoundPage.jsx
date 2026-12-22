import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homePathFor } from '../utils/routes.js';

export function NotFoundPage() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-center bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-900 dark:text-zinc-100">
      <p className="text-5xl font-semibold tracking-tight">404</p>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">We could not find that page.</p>
      <Link
        to={user ? homePathFor(user.role) : '/login'}
        className="mt-2 inline-flex items-center h-10 px-4 rounded-lg text-sm font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity"
      >
        {user ? 'Back to dashboard' : 'Go to login'}
      </Link>
    </div>
  );
}
