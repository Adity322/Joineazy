import React from 'react';
import { NavLink } from 'react-router-dom';
import { api } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { homePathFor } from '../../utils/routes.js';

const cls = ({ isActive }) =>
  `whitespace-nowrap rounded-md px-2.5 py-2 text-[13px] transition-colors ${isActive ? 'bg-zinc-200/80 dark:bg-zinc-800 font-medium' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'}`;

// Left rail on desktop, horizontal scroller on small screens.
export function Sidebar() {
  const { user } = useAuth();
  const home = homePathFor(user.role);
  const { data: courses } = useAsync(() => api.courses.listMyCourses(), []);
  return (
    <nav aria-label="Courses" className="flex gap-1 overflow-x-auto p-3 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 lg:flex-col lg:w-56 lg:shrink-0 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]">
      <NavLink end to={home} className={cls}>All courses</NavLink>
      {(courses || []).map((c) => (
        <NavLink key={c.id} to={`${home}/courses/${c.id}`} title={c.name} className={cls}>{c.code}</NavLink>
      ))}
    </nav>
  );
}
