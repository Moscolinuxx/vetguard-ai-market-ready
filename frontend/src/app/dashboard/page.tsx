'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { EmptyState } from '@/components/EmptyState';
import { RiskBadge } from '@/components/RiskBadge';
import { StatCard } from '@/components/StatCard';
import { getDogs, getModelInfo, getScreenings } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import type { Dog, Screening } from '@/lib/types';

export default function DashboardPage() {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [model, setModel] = useState<{ modelName: string; accuracy: number; status: string } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const user = getCurrentUser(); if (!user) return;
    Promise.all([getDogs(user.id), getScreenings(user.id), getModelInfo()])
      .then(([dogData, screeningData, modelData]) => { setDogs(dogData); setScreenings(screeningData); setModel(modelData); })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load dashboard.'));
  }, []);
  const high = screenings.filter((s) => s.result.riskLevel === 'High' || s.result.riskLevel === 'Emergency').length;
  const latest = screenings[0];
  return <AppShell title="Dog Owner Dashboard" subtitle="Monitor dog profiles, screening history, and model results.">{error ? <div className="mb-5 rounded-2xl border border-danger/20 bg-dangerSoft p-4 text-sm font-semibold text-danger">{error}</div> : null}<div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4"><StatCard title="Dogs" value={dogs.length} helper="Registered profiles" label="Profiles" /><StatCard title="Screenings" value={screenings.length} helper="Completed checks" label="History" /><StatCard title="Review cases" value={high} helper="High or emergency risk" label="Triage" /><StatCard title="Model accuracy" value={model ? `${Math.round(model.accuracy * 100)}%` : '...'} helper="Uploaded model artifact" label="ML" /></div>{model ? <div className="mt-6 rounded-2xl border border-border bg-white p-5 text-sm leading-6 text-subtext"><strong className="text-ink">{model.modelName}:</strong> {model.status}</div> : null}<div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]"><div className="card p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-xl font-bold text-ink">Recent screenings</h2><p className="text-sm text-subtext">Latest submitted dog health checks.</p></div><Link href="/screening" className="btn-secondary">Start Screening</Link></div>{screenings.length ? <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="text-xs uppercase text-subtext"><tr><th className="py-3">Dog</th><th>Date</th><th>Prediction</th><th>Risk</th><th>Status</th></tr></thead><tbody className="divide-y divide-border">{screenings.slice(0, 8).map((item) => <tr key={item.id}><td className="py-4 font-semibold text-ink">{item.dogName}</td><td>{item.date}</td><td>{item.result.predictedDisease}</td><td><RiskBadge level={item.result.riskLevel} /></td><td>{item.status}</td></tr>)}</tbody></table></div> : <div className="mt-6"><EmptyState title="No screening yet" text="Add a dog profile and run the first ML screening." actionLabel="Start Screening" actionHref="/screening" /></div>}</div><div className="space-y-6"><div className="card p-6"><h2 className="text-xl font-bold text-ink">Health guidance</h2><p className="mt-3 text-sm leading-6 text-subtext">The system supports early screening and referral. Do not use the prediction as final diagnosis.</p></div>{latest ? <div className="card p-6"><h2 className="text-xl font-bold text-ink">Latest result</h2><p className="mt-2 text-sm text-subtext">{latest.dogName} • {latest.date}</p><div className="mt-4 flex flex-wrap gap-2"><RiskBadge level={latest.result.riskLevel} /><span className="badge bg-primarySoft text-primary">{latest.result.predictedDisease}</span></div><p className="mt-4 text-sm leading-6 text-subtext">{latest.result.recommendation}</p></div> : null}</div></div></AppShell>;
}
