import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { IconSearch, IconBook, IconSun, IconMoon, IconPlus } from './Icons.jsx';

function IconUser({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function CommandPalette({ onSelectAssignment, onOpenCreate }) {
  const {
    commandOpen,
    setCommandOpen,
    assignments,
    currentUser,
    logout,
    setActiveNav,
    toggleTheme,
    theme,
  } = useDashboard();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];
    assignments.forEach((asg) => {
      const hay = `${asg.code} ${asg.title} ${asg.course}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `asg-${asg.id}`,
          group: 'Assignments',
          label: asg.title,
          meta: asg.code,
          icon: IconBook,
          action: () => {
            setActiveNav('assignments');
            onSelectAssignment(asg.id);
          },
        });
      }
    });
    const actions = [
      ...(currentUser.role === 'admin'
        ? [
            {
              id: 'act-create',
              group: 'Actions',
              label: 'Create new assignment',
              meta: 'Professor',
              icon: IconPlus,
              action: () => onOpenCreate(),
            },
          ]
        : []),
      {
        id: 'act-theme',
        group: 'Actions',
        label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`,
        meta: 'Theme',
        icon: theme === 'dark' ? IconSun : IconMoon,
        action: () => toggleTheme(),
      },
      {
        id: 'act-signout',
        group: 'Actions',
        label: 'Sign out',
        meta: currentUser.name,
        icon: IconUser,
        action: () => logout(),
      },
    ];

    actions.forEach((act) => {
      if (!q || act.label.toLowerCase().includes(q)) {
        list.push(act);
      }
    });

    return list;
  }, [
    query,
    assignments,
    currentUser,
    theme,
    setActiveNav,
    onSelectAssignment,
    onOpenCreate,
    toggleTheme,
    logout,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!commandOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setCommandOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [commandOpen, items, activeIndex, setCommandOpen]);

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/45 backdrop-blur-[1px]"
      onClick={() => setCommandOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <IconSearch className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assignments, switch account, or run an action..."
            className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded border border-zinc-200 dark:border-zinc-700 text-zinc-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              No matching assignments or commands.
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              const prevGroup = idx > 0 ? items[idx - 1].group : null;
              const showGroup = item.group !== prevGroup;

              return (
                <React.Fragment key={item.id}>
                  {showGroup && (
                    <div className="px-2.5 pt-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.action();
                      setCommandOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-md text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {Icon && <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" />}
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span
                      className={`font-mono text-[10px] shrink-0 ${
                        isSelected ? 'opacity-80' : 'text-zinc-400'
                      }`}
                    >
                      {item.meta}
                    </span>
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="px-3.5 py-2 border-t border-zinc-200 dark:border-zinc-800 bg-[#F7F7F5] dark:bg-[#0B0B0C] flex items-center justify-between text-[11px] text-zinc-400 font-mono">
          <span>↑↓ navigate · ↵ select</span>
          <span>Joineazy ⌘K</span>
        </div>
      </div>
    </div>
  );
}