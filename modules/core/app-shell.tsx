'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { GraduationCap, LayoutDashboard, Menu, Users, UserRound, X, LogOut } from 'lucide-react';
import { navigationFor } from './navigation';
import type { SafeUser } from './auth';

const icons: Record<string, typeof LayoutDashboard> = { '/dashboard': LayoutDashboard, '/profile': UserRound, '/users': Users, '/staff': Users };
export function AppShell({ user, children }: { user: SafeUser; children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); router.replace('/login'); router.refresh(); }
  const links = navigationFor(user.role);
  return <div className="min-h-screen md:flex">
    {open && <button aria-label="Close navigation drawer" onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-slate-950/30 md:hidden"/>}
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-100 bg-white transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6"><Link href="/dashboard" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#059B8A]"><GraduationCap/></span><span><span className="block font-bold text-slate-900">Institute</span><span className="text-xs text-slate-500">Management portal</span></span></Link><button aria-label="Close navigation" onClick={() => setOpen(false)} className="md:hidden"><X size={19}/></button></div>
      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-4 py-6">{links.map((item) => { const Icon = icons[item.href]; const active = pathname === item.href; return <Link key={item.href} onClick={() => setOpen(false)} href={item.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${active ? 'bg-teal-50 text-[#078777]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}><Icon size={18}/>{item.label}</Link>; })}</nav>
      <div className="border-t border-slate-100 p-4"><div className="mb-3 truncate px-2 text-xs text-slate-400">Signed in as <span className="font-semibold text-slate-600">{user.name}</span></div><button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50"><LogOut size={18}/>Sign out</button></div>
    </aside>
    <div className="min-w-0 flex-1"><header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-100 bg-white/90 px-5 backdrop-blur sm:px-8"><div className="flex items-center gap-3"><button aria-label="Open navigation" onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"><Menu size={20}/></button><span className="font-semibold text-slate-800">Institute Portal</span></div><span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold tracking-wide text-teal-800">{user.role}</span></header><main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">{children}</main></div>
  </div>;
}
