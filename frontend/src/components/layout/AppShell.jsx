import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Logo } from '../common/Logo.jsx';
import { ThemeToggle } from '../common/ThemeToggle.jsx';
import { Button } from '../common/Button.jsx';
import { IconLogOut } from '../common/Icons.jsx';
import { Sidebar } from './CourseSidebar.jsx';
import { homePathFor } from '../../utils/routes.js';

const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-900 dark:text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#0B0B0C]/80 backdrop-blur">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={homePathFor(user.role)} aria-label="Joineazy home" className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 dark:focus-visible:ring-zinc-100/40">
              <Logo />
            </Link>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
              {user.role}
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center text-xs font-semibold shrink-0" aria-hidden="true">
                {initials(user.name)}
              </div>
              <div className="hidden md:block min-w-0 leading-tight">
                <p className="text-sm font-medium truncate max-w-[180px]">{user.name}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[180px]">{user.email}</p>
              </div>
            </div>
            <ThemeToggle />
            <Button variant="secondary" onClick={handleLogout} loading={loggingOut} className="h-10 px-3" aria-label="Log out">
              {!loggingOut && <IconLogOut className="w-4 h-4" />}
              <span className="hidden sm:inline">Log out</span>
            </Button>
          </div>
        </div>
      </header>
      <div className="lg:flex">
        <Sidebar />
        <main className="flex-1 min-w-0 max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
