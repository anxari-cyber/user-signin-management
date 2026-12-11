import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/modules/core/db';
import { requireRole } from '@/modules/core/auth';
import { courseIdSchema, courseSchema } from '@/modules/courses/validation';

type Context = { params: { id: string } };
function validId(id: string) { return courseIdSchema.safeParse(id).success; }

export async function GET(_request: NextRequest, { params }: Context) {
  const access = await requireRole(['ADMIN', 'ACCOUNTANT', 'STUDENT']);
  if (access.response) return access.response;
  if (!validId(params.id)) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
  try {
    const item = await db.course.findUnique({ where: { id: params.id }, include: { batches: { include: { teacher: { include: { user: { select: { name: true } } } } }, orderBy: { startDate: 'asc' } } } });
    if (!item || (access.user!.role === 'STUDENT' && item.status !== 'ACTIVE')) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    return NextResponse.json({ item });
  } catch (error) {
    console.error('Course detail query failed:', error);
    return NextResponse.json({ error: 'Unable to load this course right now.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const access = await requireRole(['ADMIN']);
  if (access.response) return access.response;
  if (!validId(params.id)) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }
  const parsed = courseSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid course.', issues: parsed.error.issues }, { status: 400 });
  try {
    const item = await db.course.update({ where: { id: params.id }, data: { ...parsed.data, ...(parsed.data.thumbnailUrl !== undefined ? { thumbnailUrl: parsed.data.thumbnailUrl || null } : {}) } });
    return NextResponse.json({ item });
  } catch (error) {
    console.error('Course update failed:', error);
    return NextResponse.json({ error: 'Course not found or unable to update it.' }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const access = await requireRole(['ADMIN']);
  if (access.response) return access.response;
  if (!validId(params.id)) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
  try {
    const [course, count] = await Promise.all([db.course.findUnique({ where: { id: params.id }, select: { id: true } }), db.batch.count({ where: { courseId: params.id } })]);
    if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    if (count) return NextResponse.json({ error: 'This course has batches. Deactivate it instead, or remove its batches first.' }, { status: 409 });
    await db.course.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Course deletion failed:', error);
    return NextResponse.json({ error: 'Unable to delete this course right now.' }, { status: 500 });
  }
}
