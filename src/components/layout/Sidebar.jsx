import React, { useState, useRef, useEffect } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import {
  IconBook,
  IconCalendar,
  IconGrid,
  IconActivity,
  IconChevronDown,
  IconCheck,
  IconSliders,
  IconX,
} from '../common/Icons.jsx';

export function Sidebar() {
  const {
    currentUser,
    professors,
    students,
    activeNav,
    setActiveNav,
    switchUser,
    mobileMenuOpen,
    setMobileMenuOpen,
    triggerLoadingPreview,
    triggerErrorPreview,
    toggleEmptyPreview,
    emptyPreview,
    resetDemoData,
  } = useDashboard();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const controlsRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target)) {
        setControlsOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const navItems =
    currentUser.role === 'admin'
      ? [
          { id: 'assignments', label: 'Assignments', icon: IconBook },
          { id: 'matrix', label: 'Class Matrix', icon: IconGrid },
          { id: 'activity', label: 'Activity Ledger', icon: IconActivity },
        ]
      : [
          { id: 'assignments', label: 'Assignments', icon: IconBook },
          { id: 'calendar', label: 'Deadlines', icon: IconCalendar },
          { id: 'activity', label: 'Activity Ledger', icon: IconActivity },
        ];

  const sidebarContent = (
    <aside className="flex flex-col h-full w-64 bg-[#F7F7F5] dark:bg-[#0B0B0C] border-r border-zinc-200 dark:border-zinc-800/80 select-none">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-mono text-xs font-semibold tracking-tight">
            JE
          </div>
          <div>
            <div className="text-[13px] font-semibold tracking-tight leading-none text-zinc-900 dark:text-zinc-100">
              Joineazy
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-none">
              Academic Review
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
          aria-label="Close navigation menu"
        >
          <IconX className="w-4 h-4" />
        </button>
      </div>

      {/* Role & Account Switcher */}
      <div className="p-3 border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-1 mb-1.5">
          Active Identity
        </div>
        <button
          type="button"
          onClick={() => setSwitcherOpen((prev) => !prev)}
          aria-expanded={switcherOpen}
          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-mono text-[11px] font-medium text-zinc-700 dark:text-zinc-200 shrink-0">
              {currentUser.initials}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                {currentUser.name}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {currentUser.role === 'admin' ? 'Professor' : `Student · ${currentUser.rollNo}`}
              </div>
            </div>
          </div>
          <IconChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
              switcherOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {switcherOpen && (
          <div className="mt-2 rounded-lg bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 p-1.5 space-y-2 shadow-sm animate-fade-in">
            <div>
              <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Professors (Admin)
              </div>
              <div className="space-y-0.5">
                {professors.map((prof) => {
                  const active = prof.id === currentUser.id;
                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => {
                        switchUser(prof.id);
                        setSwitcherOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition-colors ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80'
                      }`}
                    >
                      <span className="truncate">{prof.name}</span>
                      {active && <IconCheck className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-1.5">
              <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Students
              </div>
              <div className="space-y-0.5">
                {students.map((stu) => {
                  const active = stu.id === currentUser.id;
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => {
                        switchUser(stu.id);
                        setSwitcherOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition-colors ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80'
                      }`}
                    >
                      <span className="truncate">{stu.name}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          active ? 'opacity-80' : 'text-zinc-400'
                        }`}
                      >
                        {stu.rollNo}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 p-3 space-y-1" aria-label="Workspace Navigation">
        <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-2 mb-1.5">
          Workspace
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveNav(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors ${
                active
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-950 dark:text-white font-medium'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer / Evaluator Controls */}
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 relative" ref={controlsRef}>
        {controlsOpen && (
          <div className="absolute bottom-14 left-3 right-3 rounded-lg bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 shadow-lg p-1.5 space-y-0.5 animate-fade-in z-30">
            <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              UI State Simulator
            </div>
            <button
              type="button"
              onClick={() => {
                triggerLoadingPreview();
                setControlsOpen(false);
              }}
              className="w-full text-left px-2 py-1.5 rounded text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Preview Loading State (1.2s)
            </button>
            <button
              type="button"
              onClick={() => {
                triggerErrorPreview();
                setControlsOpen(false);
              }}
              className="w-full text-left px-2 py-1.5 rounded text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Preview Error State
            </button>
            <button
              type="button"
              onClick={() => {
                toggleEmptyPreview();
                setControlsOpen(false);
              }}
              className="w-full text-left px-2 py-1.5 rounded text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between"
            >
              <span>Preview Empty State</span>
              {emptyPreview && <span className="font-mono text-[10px] text-amber-600">ON</span>}
            </button>
            <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setControlsOpen(false);
              }}
              className="w-full text-left px-2 py-1.5 rounded text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              Reset Seed Data
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setControlsOpen((prev) => !prev)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
          >
            <IconSliders className="w-3.5 h-3.5" />
            <span>Controls</span>
          </button>
          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
            Dec 18, 2026
          </span>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
