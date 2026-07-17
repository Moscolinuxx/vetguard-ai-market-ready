'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { StatCard } from '@/components/StatCard';
import { getAdminAnalytics, getScreenings } from '@/lib/api';
import type { Screening } from '@/lib/types';

type Analytics = { totalUsers: number; totalDogs: number; totalScreenings: number; reviewCases: number; model: { modelName: string; accuracy: number; macroF1: number; status: string; classes: string[] } };
export default function AdminPage() {
  const [data, setData] = useState<Analytics | null>(null); const [screenings, setScreenings] = useState<Screening[]>([]);
  useEffect(() => { getAdminAnalytics().then(setData as any).catch(() => null); getScreenings().then(setScreenings).catch(() => null); }, []);
  return <AppShell title="Admin Dashboard" subtitle="System monitoring and model transparency." requireRole="Admin"><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4"><StatCard title="Users" value={data?.totalUsers || 0} helper="Registered users" label="Auth" /><StatCard title="Dogs" value={data?.totalDogs || 0} helper="Dog profiles" label="Data" /><StatCard title="Screenings" value={data?.totalScreenings || 0} helper="Predictions" label="ML" /><StatCard title="Review cases" value={data?.reviewCases || 0} helper="High priority" label="Triage" /></div><div className="mt-6 grid gap-6 xl:grid-cols-2"><div className="card p-6"><h2 className="text-xl font-bold text-ink">Model card</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><Info title="Model" value={data?.model.modelName || 'Loading'} /><Info title="Accuracy" value={data ? `${Math.round(data.model.accuracy * 100)}%` : '...'} /><Info title="Macro F1" value={data ? `${Math.round(data.model.macroF1 * 100)}%` : '...'} /><Info title="Classes" value={data?.model.classes.join(', ') || '...'} /></div><p className="mt-4 text-sm leading-6 text-subtext">{data?.model.status}</p></div><div className="card p-6"><h2 className="text-xl font-bold text-ink">Recent predictions</h2><div className="mt-4 divide-y divide-border text-sm">{screenings.slice(0, 8).map((s) => <div key={s.id} className="py-3"><p className="font-semibold text-ink">{s.dogName} • {s.result.predictedDisease}</p><p className="text-subtext">{s.date} • {s.result.riskLevel} • {s.status}</p></div>)}</div></div></div></AppShell>;
}
function Info({ title, value }: { title: string; value: string }) { return <div className="rounded-2xl bg-muted p-4"><p className="text-sm text-subtext">{title}</p><p className="mt-1 font-bold text-ink">{value}</p></div>; }
