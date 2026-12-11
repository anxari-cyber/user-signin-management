import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Institute Portal', description: 'Training institute user and staff portal' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body suppressHydrationWarning>{children}</body></html>;
}
