import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { db } from './db';

export const SESSION_COOKIE = 'institute_session';
export type Role = 'ADMIN' | 'TEACHER' | 'ACCOUNTANT' | 'STUDENT';
export type SafeUser = { id: string; name: string; email: string; role: Role; staffId?: string | null };
export function getSessionSecret() { const secret = process.env.SESSION_SECRET; if (!secret || secret.length < 32) throw new Error('SESSION_SECRET must be set to at least 32 characters.'); return secret; }
export async function getCurrentUser(): Promise<SafeUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, getSessionSecret()) as jwt.JwtPayload;
    if (!payload.sub) return null;
    const user = await db.user.findUnique({ where: { id: payload.sub }, include: { staff: true } });
    if (!user || !user.isActive) return null;
    return { id: user.id, name: user.name, email: user.email, role: user.role, staffId: user.staff?.id ?? null };
  } catch { return null; }
}
export async function requireRole(roles: Role[]) {
  const user = await getCurrentUser();
  if (!user) return { user: null, response: NextResponse.json({ error: 'Sign in required.' }, { status: 401 }) };
  if (!roles.includes(user.role)) return { user: null, response: NextResponse.json({ error: 'You do not have permission to do this.' }, { status: 403 }) };
  return { user, response: null };
}
export async function requirePageUser() { const user = await getCurrentUser(); if (!user) redirect('/login'); return user; }
export async function pageRole(roles: Role[]) { const user = await requirePageUser(); if (!roles.includes(user.role)) redirect('/dashboard'); return user; }
export const passwordHash = (value: string) => bcrypt.hash(value, 12);
