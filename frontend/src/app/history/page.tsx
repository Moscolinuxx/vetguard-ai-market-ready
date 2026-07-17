'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { EmptyState } from '@/components/EmptyState';
import { RiskBadge } from '@/components/RiskBadge';
import { getScreenings } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import type { Screening } from '@/lib/types';

export default function HistoryPage() {
  const [items, setItems] = useState<Screening[]>([]);
  const [query, setQuery] = useState('');
  const [risk, setRisk] = useState('All');
  const [error, setError] = useState('');
  useEffect(() => { const user = getCurrentUser(); if (!user) return; getScreenings(user.id).then(setItems).catch((err) => setError(err instanceof Error ? err.message : 'Could not load history.')); }, []);
  const filtered = items.filter((item) => item.dogName.toLowerCase().includes(query.toLowerCase()) && (risk === 'All' || item.result.riskLevel === risk));
  return <AppShell title="Screening History" subtitle="Review previous model predictions.">{error ? <div className="mb-5 rounded-2xl border border-danger/20 bg-dangerSoft p-4 text-sm font-semibold text-danger">{error}</div> : null}<div className="card p-6"><div className="grid gap-3 md:grid-cols-[1fr_220px]"><input className="input" placeholder="Search dog name" value={query} onChange={(e) => setQuery(e.target.value)} /><select className="input" value={risk} onChange={(e) => setRisk(e.target.value)}><option>All</option><option>Low</option><option>Moderate</option><option>High</option><option>Emergency</option></select></div>{filtered.length ? <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="text-xs uppercase text-subtext"><tr><th className="py-3">Dog</th><th>Date</th><th>Prediction</th><th>Confidence</th><th>Risk</th><th>Human exposure</th><th>Status</th></tr></thead><tbody className="divide-y divide-border">{filtered.map((item) => <tr key={item.id}><td className="py-4 font-semibold text-ink">{item.dogName}</td><td>{item.date}</td><td>{item.result.predictedDisease}</td><td>{item.result.confidence}%</td><td><RiskBadge level={item.result.riskLevel} /></td><td><RiskBadge level={item.result.humanExposureRisk} /></td><td>{item.status}</td></tr>)}</tbody></table></div> : <div className="mt-6"><EmptyState title="No screening record" text="Run a screening first. History will appear here." actionLabel="Start Screening" actionHref="/screening" /></div>}</div></AppShell>;
}
