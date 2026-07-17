'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { getCurrentUser } from '@/lib/auth';
import type { User } from '@/lib/types';
export default function ProfilePage() { const [user, setUser] = useState<User | null>(null); useEffect(() => setUser(getCurrentUser()), []); return <AppShell title="Profile" subtitle="Account information and safety preferences."><div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]"><div className="card p-6"><h2 className="text-xl font-bold text-ink">Account details</h2><div className="mt-6 space-y-4"><Info title="Full name" value={user?.fullName || ''} /><Info title="Email" value={user?.email || ''} /><Info title="Role" value={user?.role || ''} /></div></div><div className="card p-6"><h2 className="text-xl font-bold text-ink">Use policy</h2><p className="mt-3 text-sm leading-6 text-subtext">VetGuard AI stores only project-level account, dog profile, screening, and reminder information. The current version is a prototype and does not replace veterinary diagnosis.</p></div></div></AppShell>; }
function Info({ title, value }: { title: string; value: string }) { return <div className="rounded-2xl border border-border p-4"><p className="text-sm text-subtext">{title}</p><p className="mt-1 font-bold text-ink">{value}</p></div>; }
