import React from 'react';
import { Logo } from '../common/Logo.jsx';
import { ThemeToggle } from '../common/ThemeToggle.jsx';

const POINTS = [
  'Course dashboards for professors and students',
  'Individual and group submissions, tracked live',
  'Leader-only group acknowledgements with timestamps',
];

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-[#F7F7F5] dark:bg-[#0B0B0C]">
      <aside
        className="relative hidden lg:flex flex-col justify-between p-12 text-white bg-zinc-900 bg-cover bg-center overflow-hidden"
        style={{ backgroundImage: "url('/login-hero.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-950/90 via-zinc-900/80 to-zinc-900/60" />
        <Logo light className="relative" />
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            Assignments, groups and submissions in one calm workspace.
          </h2>
          <ul className="mt-8 space-y-3 text-sm text-zinc-200">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-zinc-400">Frontend Intern · Round 2</p>
      </aside>

      <main className="flex flex-col min-h-screen">
        <div className="flex items-center justify-between px-5 sm:px-8 pt-5">
          <Logo className="lg:invisible" />
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className="w-full max-w-md animate-fade-in">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{title}</h1>
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-6 text-sm text-center text-zinc-500 dark:text-zinc-400">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  );
}
