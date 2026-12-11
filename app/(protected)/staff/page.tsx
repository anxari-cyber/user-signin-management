import { requirePageRole } from '@/modules/core/auth';
export default async function StaffPlaceholder() {
  await requirePageRole(['ADMIN']);
  return <section className="rounded-2xl border border-slate-100 bg-white p-8"><p className="text-sm font-semibold text-[#059B8A]">ADMINISTRATION · PHASE 1</p><h1 className="mt-2 text-2xl font-bold text-slate-900">Staff management foundation</h1><p className="mt-3 max-w-2xl leading-7 text-slate-500">The staff data model and role-protected area are ready. Staff directory and profile management will be added in the admin management phase.</p></section>;
}
