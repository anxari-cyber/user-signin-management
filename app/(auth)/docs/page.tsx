import Link from 'next/link';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export default async function DocsPage() {
  const readme = await readFile(join(process.cwd(), 'README.md'), 'utf8');
  return <main className="min-h-screen bg-slate-50 px-5 py-10 sm:px-8">
    <article className="prose prose-slate mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
      <nav className="mb-8 flex gap-5 text-sm font-semibold text-teal-700"><Link href="/login">Sign in</Link><Link href="/docs">Documentation</Link></nav>
      <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7 text-slate-700">{readme}</pre>
    </article>
  </main>;
}
