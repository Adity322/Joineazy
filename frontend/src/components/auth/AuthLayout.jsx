import React from 'react';
import { Logo } from '../common/Logo.jsx';
import { ThemeToggle } from '../common/ThemeToggle.jsx';
import { Link } from 'react-router-dom';

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[5fr_7fr] bg-[#F7F7F5] dark:bg-[#0B0B0C]">
    <aside
  className="relative hidden lg:flex flex-col justify-between p-10 text-white bg-zinc-900 bg-cover bg-center overflow-hidden"
  style={{ backgroundImage: "url('/login-hero.jpg')" }}
>
  <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />
  <div className="relative flex items-center justify-between gap-4">
    <Link to="/" className="text-sm font-medium hover:underline">← Back to homepage</Link>
    <Logo light />
  </div>
  <p className="relative font-mono text-xs text-zinc-300">Joineazy Academic Review · Sem V</p>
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
