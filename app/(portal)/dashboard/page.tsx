import Link from 'next/link';
import { ArrowUpRight, BookOpen, CalendarClock, CalendarDays } from 'lucide-react';
import { requirePageUser } from '@/modules/core/auth';
import { db } from '@/modules/core/db';
import { refreshBatchStatuses } from '@/modules/courses/service';

export default async function Dashboard() {
  const user = await requirePageUser();
  const canViewSchedule = user.role === 'ADMIN' || user.role === 'TEACHER';
  const teacherFilter = user.role === 'TEACHER' && user.staffId
    ? { teacherId: user.staffId }
    : {};
  const hasTeacherProfile = user.role !== 'TEACHER' || Boolean(user.staffId);

  if (canViewSchedule && hasTeacherProfile) await refreshBatchStatuses(teacherFilter);

  const courseWhere = user.role === 'STUDENT'
    ? { status: 'ACTIVE' as const }
    : user.role === 'TEACHER' && user.staffId
      ? { batches: { some: { teacherId: user.staffId } } }
      : {};
  const [courses, active, upcoming, teachers] = await Promise.all([
    user.role === 'TEACHER' && !user.staffId ? 0 : db.course.count({ where: courseWhere }),
    canViewSchedule && hasTeacherProfile ? db.batch.count({ where: { ...teacherFilter, status: 'RUNNING' } }) : 0,
    canViewSchedule && hasTeacherProfile ? db.batch.count({ where: { ...teacherFilter, status: 'UPCOMING' } }) : 0,
    user.role === 'ADMIN'
      ? db.staff.findMany({
          where: { status: 'ACTIVE', user: { role: 'TEACHER' } },
          select: { id: true, user: { select: { name: true } }, _count: { select: { batches: true } } },
          orderBy: { user: { name: 'asc' } },
        })
      : [],
  ]);

  const cards = [
    { label: user.role === 'TEACHER' ? 'My courses' : 'Courses in catalog', value: courses, Icon: BookOpen, href: '/courses' },
    ...(canViewSchedule ? [
      { label: 'Active batches', value: active, Icon: CalendarDays, href: user.role === 'TEACHER' ? '/my-batches' : '/batches' },
      { label: 'Upcoming batches', value: upcoming, Icon: CalendarClock, href: user.role === 'TEACHER' ? '/my-batches' : '/batches' },
    ] : []),
  ];

  return <>
    <p className="eyebrow">YOUR WORKSPACE</p>
    <h1 className="page-title">Good day, {user.name.split(' ')[0]}</h1>
    <p className="mt-2 text-slate-500">A clear view of learning programs and schedules.</p>

    <div className={`mt-8 grid gap-4 ${cards.length === 1 ? 'max-w-xl' : 'sm:grid-cols-2 xl:grid-cols-3'}`}>
      {cards.map(({ label, value, Icon, href }) => (
        <Link key={label} href={href} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:border-teal-200 hover:shadow-md">
          <span className="inline-flex rounded-xl bg-teal-50 p-3 text-teal-700"><Icon aria-hidden="true" /></span>
          <p className="mt-5 text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-bold">{value}</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-700">View details <ArrowUpRight size={15} aria-hidden="true" /></span>
        </Link>
      ))}
    </div>

    {user.role === 'ADMIN' && <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">Batches per teacher</h2>
          <Link href="/batches" className="text-sm font-semibold text-teal-700">View batches <ArrowUpRight className="inline" size={15} /></Link>
        </div>
        {teachers.length ? teachers.map(teacher => (
          <div key={teacher.id} className="flex justify-between border-b py-4 text-sm last:border-0">
            <span className="font-medium">{teacher.user.name}</span>
            <span className="text-slate-500">{teacher._count.batches} {teacher._count.batches === 1 ? 'batch' : 'batches'}</span>
          </div>
        )) : <p className="mt-4 text-sm text-slate-500">No active teachers to report yet.</p>}
      </section>
      <section className="rounded-2xl bg-teal-900 p-6 text-white">
        <p className="text-sm font-semibold text-teal-200">NORTHSTAR INSTITUTE</p>
        <h2 className="mt-3 text-2xl font-bold">Make learning count.</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-teal-100">Manage course offerings and keep each class on track with one connected workspace.</p>
        <Link href="/courses" className="mt-6 inline-block rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-teal-900">Explore courses</Link>
      </section>
    </div>}

    {user.role === 'TEACHER' && <section className="panel mt-8 max-w-2xl">
      <h2 className="section-title">Your teaching schedule</h2>
      <p className="mt-2 text-sm text-slate-500">Schedule totals and courses above are limited to batches assigned to your staff profile.</p>
      <Link href="/my-batches" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">Open my batches <ArrowUpRight size={15} /></Link>
    </section>}

    {(user.role === 'ACCOUNTANT' || user.role === 'STUDENT') && <section className="panel mt-8 max-w-2xl">
      <h2 className="section-title">Course catalog</h2>
      <p className="mt-2 text-sm text-slate-500">{user.role === 'STUDENT' ? 'Browse active courses available to learners.' : 'Browse course details and fees.'}</p>
      <Link href="/courses" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">Explore courses <ArrowUpRight size={15} /></Link>
    </section>}
  </>;
}
