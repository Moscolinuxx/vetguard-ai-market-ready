'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession, getCurrentUser } from '@/lib/auth';
import type { User } from '@/lib/types';

const ownerNav = [
  ['Dashboard', '/dashboard'], ['My Dogs', '/dogs'], ['New Screening', '/screening'], ['History', '/history'], ['Reports', '/reports'], ['Disease Library', '/disease-library'], ['Prevention', '/prevention'], ['Reminders', '/reminders'], ['Profile', '/profile']
];
const vetNav = [['Vet Review', '/admin']];
const adminNav = [['Admin', '/admin'], ['Architecture', '/architecture']];

export function AppShell({ children, title, subtitle, requireRole }: { children: React.ReactNode; title: string; subtitle?: string; requireRole?: 'Admin' | 'Veterinary Officer' }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const current = getCurrentUser();
    if (!current) { router.replace('/login'); return; }
    setUser(current);
  }, [router]);

  function logout() { clearSession(); router.push('/login'); }

  if (!user) return <main className="grid min-h-screen place-items-center bg-background"><div className="card p-6 text-sm font-semibold text-subtext">Loading workspace...</div></main>;

  if (requireRole && user.role !== requireRole && user.role !== 'Admin') {
    return <AppShell title="Access restricted"><div className="card p-8"><h2 className="text-xl font-bold">This page is restricted.</h2><p className="mt-2 text-sm text-subtext">Use an Admin account for this section.</p></div></AppShell>;
  }

  const nav = [...ownerNav, ...(user.role === 'Veterinary Officer' ? vetNav : []), ...(user.role === 'Admin' ? adminNav : [])];

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside className={`${mobile ? 'block' : 'hidden lg:block'} min-h-screen w-72 shrink-0 border-r border-border bg-white p-5`}>
      <Link href="/dashboard" className="mb-8 flex items-center gap-3" onClick={() => setOpen(false)}>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-white">VG</div>
        <div><p className="font-extrabold text-ink">VetGuard AI</p><p className="text-xs text-subtext">Zoonotic disease screening</p></div>
      </Link>
      <div className="mb-5 rounded-2xl bg-muted p-4"><p className="text-sm font-bold text-ink">{user.fullName}</p><p className="mt-1 text-xs text-subtext">{user.role}</p></div>
      <nav className="space-y-1">
        {nav.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${pathname === href ? 'bg-primary text-white' : 'text-subtext hover:bg-primarySoft hover:text-primary'}`}>{label}</Link>)}
      </nav>
      <button onClick={logout} className="mt-8 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold text-danger transition hover:bg-dangerSoft">Logout</button>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      {open ? <div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-label="Close menu" /><div className="absolute left-0 top-0 h-full w-[86%] max-w-sm overflow-y-auto bg-white"><Sidebar mobile /></div></div> : null}
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3"><button className="btn-plain lg:hidden" onClick={() => setOpen(true)}>Menu</button><div className="min-w-0"><h1 className="truncate text-xl font-bold text-ink sm:text-2xl">{title}</h1>{subtitle ? <p className="mt-1 hidden text-sm text-subtext sm:block">{subtitle}</p> : null}</div></div>
            <Link href="/screening" className="btn-primary hidden sm:inline-flex">New Screening</Link>
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
