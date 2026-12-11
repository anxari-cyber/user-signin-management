import { AppShell } from '@/modules/core/app-shell';
import { requirePageUser } from '@/modules/core/auth';
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  return <AppShell user={user}>{children}</AppShell>;
}
