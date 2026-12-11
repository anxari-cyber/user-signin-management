'use client';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LockKeyhole, Mail } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: data.get('email'), password: data.get('password') }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? 'Sign in failed.'); return; }
      router.push('/dashboard'); router.refresh();
    } catch { setError('Could not reach the server. Please try again.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-8 space-y-5">
    <div><label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="email">Email address</label><div className="relative"><Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input id="email" name="email" type="email" autoComplete="username" required className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" placeholder="you@institute.com"/></div></div>
    <div><label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="password">Password</label><div className="relative"><LockKeyhole className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input id="password" name="password" type="password" autoComplete="current-password" minLength={8} required className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" placeholder="Enter your password"/></div></div>
    {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    <button disabled={busy} className="w-full rounded-xl bg-[#059B8A] px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button>
  </form>;
}
