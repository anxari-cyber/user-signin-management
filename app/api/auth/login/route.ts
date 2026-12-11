import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/modules/core/db';
import { getSessionSecret, SESSION_COOKIE } from '@/modules/core/auth';
import { loginSchema } from '@/modules/core/validation';

export async function POST(request: NextRequest) {
  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email and password of at least 8 characters.' }, { status: 400 });
    const email = parsed.data.email.trim().toLowerCase();
    const user = await db.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
    }
    const token = jwt.sign({ sub: user.id, role: user.role }, getSessionSecret(), { expiresIn: '8h' });
    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 8 });
    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error instanceof Error && error.message.includes('SESSION_SECRET') ? error.message : 'Unable to sign in right now.' }, { status: 500 });
  }
}
