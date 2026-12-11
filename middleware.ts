import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('institute_session')?.value;
  const pathname = request.nextUrl.pathname;
  const isPublicDocument = pathname === '/README.md';
  const isLogin = pathname === '/login';
  const secret = process.env.SESSION_SECRET;
  let valid = false;
  if (token && secret && secret.length >= 32) {
    try { await jwtVerify(token, new TextEncoder().encode(secret)); valid = true; } catch { valid = false; }
  }
  if (!valid && !isLogin && !isPublicDocument) return NextResponse.redirect(new URL('/login', request.url));
  return NextResponse.next();
}
export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] };
