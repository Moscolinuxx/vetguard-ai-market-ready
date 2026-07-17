'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { login } from '@/lib/api';
import { saveSession } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true);
    try { const session = await login(email, password); saveSession(session.user, session.accessToken); router.push('/dashboard'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Login failed.'); }
    finally { setLoading(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-background px-4 py-10 grid-bg"><div className="w-full max-w-md card p-6 sm:p-8"><Link href="/" className="mb-8 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-white">VG</div><div><p className="font-extrabold text-ink">VetGuard AI</p><p className="text-xs text-subtext">Secure access</p></div></Link><h1 className="text-2xl font-bold text-ink">Login</h1><p className="mt-2 text-sm leading-6 text-subtext">Use an account you created. No demo fallback login is enabled.</p>{error ? <div className="mt-5 rounded-2xl border border-danger/20 bg-dangerSoft p-4 text-sm font-semibold text-danger">{error}</div> : null}<form onSubmit={submit} className="mt-6 space-y-4"><div><label className="label">Email address</label><input className="input mt-2" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required /></div><div><label className="label">Password</label><input className="input mt-2" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required /></div><button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button></form><p className="mt-6 text-center text-sm text-subtext">New here? <Link href="/register" className="font-bold text-primary">Create account</Link></p></div></main>;
}
