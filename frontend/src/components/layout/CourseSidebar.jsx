import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { api } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { homePathFor } from '../../utils/routes.js';
import { IconActivity, IconBook, IconCalendar, IconGrid } from '../common/Icons.jsx';

const cls = (active) =>
  `flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors ${active ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-950 dark:text-white font-medium' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'}`;
const heading = 'px-2 mb-1.5 text-[11px] font-medium text-zinc-400';

export function SidebarNav({ onNavigate }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const home = homePathFor(user.role);
  const { data: courses } = useAsync(() => api.courses.listMyCourses(), []);
  const inCourses = pathname === home || pathname.startsWith(`${home}/courses`);
  const items = [
    { to: home, label: 'Assignments', Icon: IconBook, active: inCourses },
    user.role === 'professor' ? { to: `${home}/matrix`, label: 'Class Matrix', Icon: IconGrid } : { to: `${home}/deadlines`, label: 'Deadlines', Icon: IconCalendar },
    { to: `${home}/activity`, label: 'Activity Ledger', Icon: IconActivity },
  ];
  return (
    <nav aria-label="Workspace" className="flex-1 overflow-y-auto p-3 space-y-5">
      <div className="space-y-1">
        <p className={heading}>Workspace</p>
        {items.map(({ to, label, Icon, active }) => (
          <NavLink key={to} end to={to} onClick={onNavigate} className={({ isActive }) => cls(active ?? isActive)}>
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </div>
      <div className="space-y-1">
        <p className={heading}>Courses</p>
        {(courses || []).map((c) => (
          <NavLink key={c.id} to={`${home}/courses/${c.id}`} onClick={onNavigate} className={({ isActive }) => cls(isActive)}>
            <span className="font-mono text-[11px]">{c.code}</span>
            <span className="truncate">{c.name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
