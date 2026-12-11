import { getCurrentUser } from '@/modules/core/auth';
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 });
  return Response.json({ user });
}
