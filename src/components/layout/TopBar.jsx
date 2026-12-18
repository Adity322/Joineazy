import React from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import {
  IconMenu,
  IconSearch,
  IconSun,
  IconMoon,
  IconPlus,
} from '../common/Icons.jsx';

const NAV_TITLES = {
  assignments: 'Assignments',
  calendar: 'Deadlines & Schedule',
  matrix: 'Class Completion Matrix',
  activity: 'Activity Ledger',
};

export function TopBar({ onOpenCreate }) {
  const {
    currentUser,
    activeNav,
    theme,
    toggleTheme,
    setMobileMenuOpen,
    setCommandOpen,
  } = useDashboard();

  return (
    <header className="h-14 shrink-0 px-4 lg:px-6 bg-white/80 dark:bg-[#121214]/80 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-3 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden p-1.5 -ml-1.5 rounded-md text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          aria-label="Open menu"
        >
          <IconMenu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-zinc-400 dark:text-zinc-500 hidden sm:inline">
            {currentUser.role === 'admin' ? 'Faculty' : 'Student'}
          </span>
          <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">/</span>
          <h1 className="font-semibold text-zinc-900 dark:text-zinc-100 truncate tracking-tight">
            {NAV_TITLES[activeNav] || 'Dashboard'}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Command Palette Trigger */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-[#F7F7F5] dark:bg-[#0B0B0C] hover:border-zinc-300 dark:hover:border-zinc-700 text-xs text-zinc-500 dark:text-zinc-400 transition-colors"
          aria-label="Open command palette"
        >
          <IconSearch className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Jump to...</span>
          <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-500">
            ⌘K
          </kbd>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <IconSun className="w-4 h-4" /> : <IconMoon className="w-4 h-4" />}
        </button>

        {/* Primary Action for Professor */}
        {currentUser.role === 'admin' && (
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors"
          >
            <IconPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Assignment</span>
            <span className="sm:hidden">New</span>
          </button>
        )}
      </div>
    </header>
  );
}
