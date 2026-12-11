import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/modules/core/db';
import { requireRole } from '@/modules/core/auth';
import { courseSchema, pageQuerySchema } from '@/modules/courses/validation';
import { nextCode } from '@/modules/courses/service';

export async function GET(request: NextRequest) {
  const access = await requireRole(['ADMIN', 'ACCOUNTANT', 'STUDENT']);
  if (access.response) return access.response;
  const parsed = pageQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid course filters.' }, { status: 400 });
  const { page, pageSize, search, category, level, status } = parsed.data;
  const where = {
    ...(access.user!.role === 'STUDENT' ? { status: 'ACTIVE' as const } : status ? { status } : {}),
    ...(category ? { category: { equals: category, mode: 'insensitive' as const } } : {}),
    ...(level ? { level } : {}),
    ...(search ? { OR: [{ name: { contains: search, mode: 'insensitive' as const } }, { code: { contains: search, mode: 'insensitive' as const } }, { category: { contains: search, mode: 'insensitive' as const } }] } : {}),
  };
  try {
    const [items, total] = await Promise.all([
      db.course.findMany({ where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { createdAt: 'desc' }, include: { _count: { select: { batches: true } } } }),
      db.course.count({ where }),
    ]);
    return NextResponse.json({ items, total, page, pageSize, pageCount: Math.ceil(total / pageSize) });
  } catch (error) {
    console.error('Course catalog query failed:', error);
    return NextResponse.json({ error: 'Unable to load the course catalog right now.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const access = await requireRole(['ADMIN']);
  if (access.response) return access.response;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }
  const parsed = courseSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid course.', issues: parsed.error.issues }, { status: 400 });
  try {
    const code = await nextCode('course');
    const item = await db.course.create({ data: { ...parsed.data, thumbnailUrl: parsed.data.thumbnailUrl || null, code } });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Course creation failed:', error);
    return NextResponse.json({ error: 'Unable to create this course right now.' }, { status: 500 });
  }
}
