import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/modules/core/db';
import { getSessionSecret, SESSION_COOKIE } from '@/modules/core/auth';
import { isLoginBlocked, recordLoginFailure, clearLoginFailures } from '@/modules/core/login-limiter';
import { loginSchema } from '@/modules/courses/validation';

export async function POST(request: NextRequest) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email and password of at least 8 characters.' }, { status: 400 });

  const email = parsed.data.email.trim().toLowerCase();
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwardedFor || request.headers.get('x-real-ip') || 'unknown';
  const keys = [`email:${email}`, `ip:${ip}`];
  if (isLoginBlocked(keys)) return NextResponse.json({ error: 'Too many unsuccessful sign-in attempts. Try again in 15 minutes.' }, { status: 429 });

  try {
    const user = await db.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      recordLoginFailure(keys);
      return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
    }
    clearLoginFailures(keys);
    const token = jwt.sign({ sub: user.id }, getSessionSecret(), { expiresIn: '8h' });
    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 8 });
    return response;
  } catch (error) {
    const message = error instanceof Error && error.message.includes('SESSION_SECRET') ? error.message : 'Unable to sign in. Check database setup and try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
