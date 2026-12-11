import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/modules/core/db';
import { authErrorResponse, requireRole } from '@/modules/core/auth';
import { changePasswordSchema } from '@/modules/core/validation';

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(['ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT']);
    const parsed = changePasswordSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Check the submitted values.' }, { status: 400 });
    const record = await db.user.findUnique({ where: { id: user.id } });
    if (!record || !(await bcrypt.compare(parsed.data.currentPassword, record.passwordHash))) {
      return NextResponse.json({ error: 'Your current password is incorrect.' }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await db.user.update({ where: { id: user.id }, data: { passwordHash } });
    return NextResponse.json({ success: true });
  } catch (error) { return authErrorResponse(error); }
}
