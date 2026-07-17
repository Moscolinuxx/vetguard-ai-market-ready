'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { register } from '@/lib/api';
import { saveSession } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', role: 'Dog Owner' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try { const user = await register(form); saveSession(user); router.push('/dashboard'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Registration failed.'); }
    finally { setLoading(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-background px-4 py-10 grid-bg"><div className="w-full max-w-xl card p-6 sm:p-8"><Link href="/" className="mb-8 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-white">VG</div><div><p className="font-extrabold text-ink">VetGuard AI</p><p className="text-xs text-subtext">Create screening account</p></div></Link><h1 className="text-2xl font-bold text-ink">Create account</h1><p className="mt-2 text-sm leading-6 text-subtext">Dog Owner is the normal role. Admin is for project defence and system review.</p>{error ? <div className="mt-5 rounded-2xl border border-danger/20 bg-dangerSoft p-4 text-sm font-semibold text-danger">{error}</div> : null}<form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><label className="label">Full name</label><input className="input mt-2" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div><div className="sm:col-span-2"><label className="label">Email</label><input className="input mt-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" required /></div><div><label className="label">Password</label><input className="input mt-2" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" required /></div><div><label className="label">Confirm password</label><input className="input mt-2" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} type="password" required /></div><div className="sm:col-span-2"><label className="label">Role</label><select className="input mt-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option>Dog Owner</option><option>Veterinary Officer</option><option>Admin</option></select></div><button className="btn-primary sm:col-span-2" disabled={loading}>{loading ? 'Creating account...' : 'Create Account'}</button></form><p className="mt-6 text-center text-sm text-subtext">Already have an account? <Link href="/login" className="font-bold text-primary">Login</Link></p></div></main>;
}
