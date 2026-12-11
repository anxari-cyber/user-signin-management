'use client';
import { FormEvent, useState } from 'react';
export function ChangePasswordForm() {
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage(''); setError(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword: form.get('currentPassword'), newPassword: form.get('newPassword') }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? 'Password could not be changed.'); return; }
      event.currentTarget.reset(); setMessage('Your password has been changed.');
    } catch { setError('Could not reach the server. Please try again.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-5 space-y-4"><div><label htmlFor="currentPassword" className="mb-1.5 block text-sm font-semibold text-slate-700">Current password</label><input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" minLength={8} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"/></div><div><label htmlFor="newPassword" className="mb-1.5 block text-sm font-semibold text-slate-700">New password</label><input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={8} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"/></div>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}{message && <p role="status" className="text-sm text-teal-800">{message}</p>}<button disabled={busy} className="rounded-xl bg-[#059B8A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60">{busy ? 'Updating…' : 'Update password'}</button></form>;
}
