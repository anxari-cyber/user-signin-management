import { Users, ShieldCheck, GraduationCap } from 'lucide-react';
import { requirePageUser } from '@/modules/core/auth';
import { db } from '@/modules/core/db';
const cards = [
  { label: 'User accounts', key: 'users', icon: Users },
  { label: 'Staff members', key: 'staff', icon: ShieldCheck },
  { label: 'Active teachers', key: 'teachers', icon: GraduationCap },
] as const;
export default async function DashboardPage() {
  const user = await requirePageUser();
  const isAdmin = user.role === 'ADMIN';
  const [users, staff, teachers] = isAdmin ? await Promise.all([db.user.count(), db.staff.count(), db.user.count({ where: { role: 'TEACHER', isActive: true } })]) : [0, 0, 0];
  const values = { users, staff, teachers };
  return <div><p className="text-sm font-semibold text-[#059B8A]">YOUR WORKSPACE</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Welcome, {user.name.split(' ')[0]}</h1><p className="mt-2 text-slate-500">{isAdmin ? 'Here is a snapshot of the institute account foundation.' : 'Your personal institute workspace is ready.'}</p>
    {isAdmin ? <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map((card) => { const Icon = card.icon; return <article key={card.key} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#059B8A]"><Icon size={21}/></div><p className="mt-5 text-sm font-medium text-slate-500">{card.label}</p><p className="mt-1 text-3xl font-bold text-slate-900">{values[card.key]}</p></article>; })}</div> : <article className="mt-8 max-w-xl rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"><p className="text-sm font-medium text-slate-500">Account role</p><p className="mt-1 text-2xl font-bold text-slate-900">{user.role}</p><p className="mt-3 text-sm text-slate-500">Your account information and password settings are available from My profile.</p></article>}
  </div>;
}
