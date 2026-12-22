import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Logo } from '../common/Logo.jsx';
import { ThemeToggle } from '../common/ThemeToggle.jsx';
import { Button } from '../common/Button.jsx';
import { IconLogOut } from '../common/Icons.jsx';
import { SidebarNav } from './CourseSidebar.jsx';
import { homePathFor } from '../../utils/routes.js';

const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  };

  const panel = (
    <aside className="flex flex-col h-full w-64 bg-[#F7F7F5] dark:bg-[#0B0B0C] border-r border-zinc-200 dark:border-zinc-800">
      <Link to={homePathFor(user.role)} aria-label="Joineazy home" className="h-14 px-4 shrink-0 flex items-center gap-2.5 border-b border-zinc-200 dark:border-zinc-800">
        <span className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-mono text-xs font-semibold">JE</span>
        <span className="leading-tight">
          <span className="block text-[13px] font-semibold">Joineazy</span>
          <span className="block text-[11px] text-zinc-500">Academic Review</span>
        </span>
      </Link>
      <SidebarNav onNavigate={() => setOpen(false)} />
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center text-xs font-semibold shrink-0" aria-hidden="true">
            {initials(user.name)}
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-[13px] font-medium truncate">{user.name}</p>
            <p className="text-[11px] text-zinc-500 truncate capitalize">{user.role}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button variant="secondary" onClick={handleLogout} loading={loggingOut} className="h-9 px-3">
            {!loggingOut && <IconLogOut className="w-4 h-4" />}
            Log out
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen lg:flex bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-900 dark:text-zinc-100">
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">{panel}</div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative h-full w-64">{panel}</div>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0C]">
          <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className="text-sm font-medium">☰ Menu</button>
          <Logo />
        </header>
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
