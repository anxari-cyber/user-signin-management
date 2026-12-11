'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, ArrowRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';

type Course = { id: string; code: string; name: string; description: string; category: string; level: string; durationValue: number; durationUnit: string; fee: string | number; status: string; thumbnailUrl?: string | null; _count?: { batches: number } };
const PAGE_SIZE = 9;

export function CourseManager({ role }: { role: string }) {
  const [items, setItems] = useState<Course[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<{ course: Course; action: 'delete' | 'activate' | 'deactivate' } | null>(null);
  const admin = role === 'ADMIN';

  async function load(signal: AbortSignal = new AbortController().signal) {
    setBusy(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
    if (query) params.set('search', query);
    if (category) params.set('category', category);
    if (level) params.set('level', level);
    if (status) params.set('status', status);
    try {
      const response = await fetch(`/api/courses?${params}`, { signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load courses.');
      setItems(data.items);
      setTotal(data.total);
    } catch (cause) {
      if (cause instanceof Error && cause.name === 'AbortError') return;
      setError(cause instanceof Error ? cause.message : 'Unable to load courses.');
    } finally { if (!signal.aborted) setBusy(false); }
  }

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => { void load(controller.signal); }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, category, level, status, page]);

  function changeFilter(update: () => void) { update(); setPage(1); }
  function toggle(course: Course) { setConfirm({ course, action: course.status === 'ACTIVE' ? 'deactivate' : 'activate' }); }
  function remove(course: Course) { setConfirm({ course, action: 'delete' }); }

  async function runConfirmed() {
    if (!confirm) return;
    const { course, action } = confirm;
    setConfirm(null);
    setError('');
    const response = await fetch(`/api/courses/${course.id}`, {
      method: action === 'delete' ? 'DELETE' : 'PATCH',
      ...(action !== 'delete' ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: action === 'activate' ? 'ACTIVE' : 'INACTIVE' }) } : {}),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || 'Unable to update course.');
    else { setNotice(action === 'delete' ? 'Course deleted.' : 'Course status updated.'); if (items.length === 1 && page > 1) setPage(page - 1); else void load(); }
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return <>
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div><p className="eyebrow">LEARNING CATALOG</p><h1 className="page-title">Courses</h1><p className="mt-2 text-slate-500">Explore the programs that move learners forward.</p></div>
      {admin && <Link href="/courses/new" className="primary-btn"><Plus size={17} /> Add course</Link>}
    </header>
    <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <label className="relative"><span className="sr-only">Search courses</span><Search className="absolute left-3 top-3 text-slate-400" size={18} /><input className="field pl-10" placeholder="Search course or code…" value={query} onChange={e => changeFilter(() => setQuery(e.target.value))} /></label>
      <label><span className="sr-only">Filter category</span><input className="field" list="course-categories" value={category} onChange={e => changeFilter(() => setCategory(e.target.value))} placeholder="All categories" /><datalist id="course-categories">{['IT', 'Design', 'Language', 'Business'].map(x => <option key={x} value={x} />)}</datalist></label>
      <label><span className="sr-only">Filter by level</span><select className="field" value={level} onChange={e => changeFilter(() => setLevel(e.target.value))}><option value="">All levels</option>{['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map(x => <option key={x}>{x}</option>)}</select></label>
      {admin && <label><span className="sr-only">Filter by status</span><select className="field" value={status} onChange={e => changeFilter(() => setStatus(e.target.value))}><option value="">All statuses</option><option>ACTIVE</option><option>INACTIVE</option></select></label>}
    </div>
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-800">{notice}</p>}
    {confirm && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-5"><section role="dialog" aria-modal="true" aria-labelledby="course-confirm-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 id="course-confirm-title" className="text-lg font-bold">{confirm.action === 'delete' ? 'Delete course?' : confirm.action === 'deactivate' ? 'Deactivate course?' : 'Activate course?'}</h2>
      <p className="mt-2 text-sm text-slate-600">{confirm.action === 'delete' ? `Delete ${confirm.course.name}? This cannot be undone.` : `${confirm.action === 'deactivate' ? 'Deactivate' : 'Activate'} ${confirm.course.name}?`}</p>
      {confirm.action === 'delete' && <p className="mt-2 text-sm text-amber-700">Courses with assigned batches cannot be deleted; deactivate one instead.</p>}
      <div className="mt-6 flex justify-end gap-3"><button className="secondary-btn" onClick={() => setConfirm(null)}>Cancel</button><button className={confirm.action === 'delete' ? 'rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white' : 'primary-btn'} onClick={() => void runConfirmed()}>Confirm</button></div>
    </section></div>}
    {busy ? <p className="py-12 text-center text-slate-500">Loading courses…</p> : !items.length ? <div className="panel mt-6 text-center"><BookOpen className="mx-auto text-slate-300" /><p className="mt-3 font-semibold">No courses found</p><p className="mt-1 text-sm text-slate-500">Try changing your search or filters.</p></div> : <>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map(course => <article key={course.id} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {course.thumbnailUrl ? <img src={course.thumbnailUrl} alt="" className="h-36 w-full object-cover" /> : <div className="h-2 bg-gradient-to-r from-teal-700 to-teal-400" />}
        <div className="p-5"><div className="flex items-center justify-between"><span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">{course.category}</span><span className={`badge ${course.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}`}>{course.status}</span></div>
          <p className="mt-4 text-xs font-semibold tracking-wide text-slate-400">{course.code} · {course.level}</p><Link href={`/courses/${course.id}`} className="mt-1 block text-lg font-bold hover:text-teal-700">{course.name}</Link>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">{course.description || 'A practical, instructor-led learning program.'}</p>
          <div className="mt-4 flex items-center justify-between border-t pt-4 text-sm"><span className="font-bold">${Number(course.fee).toLocaleString()}</span><span className="text-slate-500">{course.durationValue} {course.durationUnit.toLowerCase()} · {course._count?.batches ?? 0} batches</span></div>
          <div className="mt-4 flex items-center justify-between"><Link href={`/courses/${course.id}`} className="text-sm font-semibold text-teal-700">Details <ArrowRight className="inline" size={15} /></Link>{admin && <div className="flex gap-3"><button className="text-xs font-semibold text-slate-500" onClick={() => toggle(course)}>{course.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</button><button className="text-xs font-semibold text-red-600" onClick={() => remove(course)}>Delete</button></div>}</div>
        </div></article>)}</div>
      <nav aria-label="Course pages" className="mt-6 flex items-center justify-between"><p className="text-sm text-slate-500">Showing {Math.min((page - 1) * PAGE_SIZE + 1, total)}–{Math.min(page * PAGE_SIZE, total)} of {total} courses</p><div className="flex gap-2"><button className="secondary-btn" aria-label="Previous page" disabled={page <= 1 || busy} onClick={() => setPage(p => p - 1)}><ChevronLeft size={17} /> Previous</button><span className="self-center px-2 text-sm text-slate-600">Page {page} of {pageCount}</span><button className="secondary-btn" aria-label="Next page" disabled={page >= pageCount || busy} onClick={() => setPage(p => p + 1)}>Next <ChevronRight size={17} /></button></div></nav>
    </>}
  </>;
}

export function CourseForm({ initial }: { initial?: Course }) {
  const [form, setForm] = useState({ name: initial?.name ?? '', description: initial?.description ?? '', category: initial?.category ?? 'IT', level: initial?.level ?? 'BEGINNER', durationValue: String(initial?.durationValue ?? 8), durationUnit: initial?.durationUnit ?? 'WEEKS', fee: String(initial?.fee ?? 0), thumbnailUrl: initial?.thumbnailUrl ?? '', status: initial?.status ?? 'ACTIVE' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  function set(key: string, value: string) { setForm(current => ({ ...current, [key]: value })); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(''); setSaving(true);
    try {
      const response = await fetch(initial ? `/api/courses/${initial.id}` : '/api/courses', { method: initial ? 'PATCH' : 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...form, durationValue: Number(form.durationValue), fee: Number(form.fee) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to save course.');
      router.push(`/courses/${data.item.id}`); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save course.'); }
    finally { setSaving(false); }
  }
  return <form onSubmit={submit} className="panel mt-7 grid gap-5 md:grid-cols-2">
    <div><label className="field-label" htmlFor="c-name">Course name</label><input className="field" id="c-name" required minLength={2} maxLength={120} value={form.name} onChange={e => set('name', e.target.value)} /></div>
    <div><label className="field-label" htmlFor="c-category">Category</label><input className="field" id="c-category" required minLength={2} maxLength={60} value={form.category} onChange={e => set('category', e.target.value)} /></div>
    <div><label className="field-label" htmlFor="c-level">Level</label><select className="field" id="c-level" value={form.level} onChange={e => set('level', e.target.value)}>{['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map(x => <option key={x}>{x}</option>)}</select></div>
    <div className="grid grid-cols-2 gap-3"><div><label className="field-label" htmlFor="c-duration">Duration</label><input id="c-duration" className="field" type="number" min="1" required value={form.durationValue} onChange={e => set('durationValue', e.target.value)} /></div><div><label className="field-label" htmlFor="c-unit">Unit</label><select className="field" id="c-unit" value={form.durationUnit} onChange={e => set('durationUnit', e.target.value)}><option>WEEKS</option><option>MONTHS</option></select></div></div>
    <div><label className="field-label" htmlFor="c-fee">Fee (USD)</label><input className="field" id="c-fee" type="number" min="0" step="0.01" required value={form.fee} onChange={e => set('fee', e.target.value)} /></div>
    <div><label className="field-label" htmlFor="c-status">Status</label><select className="field" id="c-status" value={form.status} onChange={e => set('status', e.target.value)}><option>ACTIVE</option><option>INACTIVE</option></select></div>
    <div className="md:col-span-2"><label className="field-label" htmlFor="c-thumbnail">Thumbnail image URL (optional)</label><input className="field" id="c-thumbnail" type="url" maxLength={2048} value={form.thumbnailUrl} onChange={e => set('thumbnailUrl', e.target.value)} placeholder="https://example.com/course.jpg" /></div>
    <div className="md:col-span-2"><label className="field-label" htmlFor="c-description">Description</label><textarea className="field min-h-28" id="c-description" maxLength={3000} value={form.description} onChange={e => set('description', e.target.value)} /></div>
    {error && <p role="alert" className="md:col-span-2 text-sm text-red-700">{error}</p>}<button disabled={saving} className="primary-btn md:col-span-2 md:justify-self-start">{saving ? 'Saving…' : initial ? 'Save changes' : 'Create course'}</button>
  </form>;
}
