'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { BookOpen, CalendarDays, CalendarClock, GraduationCap, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { navigationFor } from './navigation';

const icons = { '/dashboard': LayoutDashboard, '/courses': BookOpen, '/batches': CalendarDays, '/my-batches': CalendarClock };

export function AppShell({ user, children }: { user: { name: string; role: string }; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  async function logout() {
    if (signingOut) return;
    setSigningOut(true);
    setLogoutError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Sign out could not be completed. Please try again.');
      router.replace('/login');
      router.refresh();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to sign out right now.');
      setSigningOut(false);
    }
  }

  return <div className="min-h-screen md:flex">
    {open && <button type="button" aria-label="Close navigation drawer" onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-slate-950/35 md:hidden" />}
    <aside id="portal-navigation" aria-label="Sidebar" className={`${open ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-100 bg-white transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0`}>
      <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
        <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-3">
          <span className="rounded-xl bg-teal-50 p-2.5 text-teal-700"><GraduationCap aria-hidden="true" /></span>
          <span className="font-bold">Northstar Institute<small className="block text-xs font-normal text-slate-400">Learning management</small></span>
        </Link>
        <button type="button" className="rounded-lg p-2 text-slate-600 hover:bg-slate-50 md:hidden" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={20} /></button>
      </div>
      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-4 py-6">
        {navigationFor(user.role as Parameters<typeof navigationFor>[0]).map(item => {
          const Icon = icons[item.href as keyof typeof icons] ?? LayoutDashboard;
          const active = path === item.href || (item.href !== '/dashboard' && path.startsWith(`${item.href}/`));
          return <Link aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)} key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${active ? 'bg-teal-50 text-teal-800' : 'text-slate-500 hover:bg-slate-50'}`}>
            <Icon size={18} aria-hidden="true" />{item.label}
          </Link>;
        })}
      </nav>
      <div className="border-t p-4">
        <p className="truncate px-2 text-xs text-slate-500"><span className="font-semibold text-slate-700">{user.name}</span><span aria-hidden="true"> · </span>{user.role}</p>
        {logoutError && <p role="alert" className="mt-2 px-2 text-xs text-red-700">{logoutError}</p>}
        <button type="button" disabled={signingOut} onClick={() => void logout()} className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-60">
          <LogOut size={17} aria-hidden="true" />{signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-white/95 px-4 backdrop-blur sm:px-8">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Open navigation" aria-expanded={open} aria-controls="portal-navigation" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" onClick={() => setOpen(true)}><Menu size={21} /></button>
          <span className="font-semibold text-slate-700">Institute workspace</span>
        </div>
        <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">{user.role}</span>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  </div>;
}
