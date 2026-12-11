import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import jwt from 'jsonwebtoken';
import { db } from './db';

export const SESSION_COOKIE = 'institute_session';
export type SessionClaims = { sub: string; role: 'ADMIN' | 'TEACHER' | 'ACCOUNTANT' | 'STUDENT' };
export type SafeUser = { id: string; name: string; email: string; role: SessionClaims['role']; phone: string | null };

export function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET must be configured with at least 32 characters.');
  return secret;
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const claims = jwt.verify(token, getSessionSecret()) as SessionClaims;
    const user = await db.user.findUnique({ where: { id: claims.sub }, select: { id: true, name: true, email: true, role: true, phone: true, isActive: true } });
    if (!user?.isActive) return null;
    return { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone };
  } catch { return null; }
}

export async function requirePageRole(roles: SessionClaims['role'][]): Promise<SafeUser> {
  const user = await requirePageUser();
  if (!roles.includes(user.role)) redirect('/dashboard');
  return user;
}

export async function requireRole(roles: SessionClaims['role'][]): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError(401, 'Authentication required');
  if (!roles.includes(user.role)) throw new AuthError(403, 'You do not have permission to access this resource');
  return user;
}

export async function requirePageUser() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

export class AuthError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function authErrorResponse(error: unknown) {
  if (error instanceof AuthError) return Response.json({ error: error.message }, { status: error.status });
  console.error(error);
  return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
}
