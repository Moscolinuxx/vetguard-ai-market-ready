'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { DisclaimerCard } from '@/components/DisclaimerCard';
import { EmptyState } from '@/components/EmptyState';
import { RiskBadge } from '@/components/RiskBadge';
import { getScreenings } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import type { Screening } from '@/lib/types';

export default function ReportsPage() {
  const [items, setItems] = useState<Screening[]>([]);
  const [selected, setSelected] = useState('');
  useEffect(() => { const user = getCurrentUser(); if (!user) return; getScreenings(user.id).then((data) => { setItems(data); setSelected(data[0]?.id || ''); }); }, []);
  const current = items.find((item) => item.id === selected) || items[0];
  return <AppShell title="Reports" subtitle="Printable screening reports for veterinary discussion.">{items.length ? <div className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]"><div className="space-y-4 no-print">{items.map((item) => <button key={item.id} className={`w-full text-left soft-card p-5 ${selected === item.id ? 'border-primary ring-4 ring-primary/10' : ''}`} onClick={() => setSelected(item.id)}><div className="flex items-center justify-between gap-3"><div><p className="font-bold text-ink">{item.dogName}</p><p className="text-sm text-subtext">{item.date} • {item.result.predictedDisease}</p></div><RiskBadge level={item.result.riskLevel} /></div></button>)}</div>{current ? <div className="card p-8"><div className="flex items-start justify-between gap-6 border-b border-border pb-6"><div><p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">VetGuard AI Report</p><h2 className="mt-2 text-3xl font-extrabold text-ink">Screening Summary</h2><p className="mt-2 text-sm text-subtext">Generated for preliminary veterinary discussion.</p></div><RiskBadge level={current.result.riskLevel} /></div><div className="mt-6 grid gap-4 md:grid-cols-2"><Info title="Dog" value={current.dogName} /><Info title="Date" value={current.date} /><Info title="Predicted disease" value={current.result.predictedDisease} /><Info title="Confidence" value={`${current.result.confidence}%`} /><Info title="Model accuracy" value={`${current.result.modelAccuracy}%`} /><Info title="Human exposure" value={current.result.humanExposureRisk} /></div><Section title="Recommendation" text={current.result.recommendation} /><Section title="Model explanation" text={current.result.explanation} /><div className="mt-6"><DisclaimerCard /></div><button className="btn-primary mt-6 no-print" onClick={() => window.print()}>Print / Save PDF</button></div> : null}</div> : <EmptyState title="No report yet" text="Run a screening first to generate a report." actionLabel="Start Screening" actionHref="/screening" />}</AppShell>;
}
function Info({ title, value }: { title: string; value: string }) { return <div className="rounded-2xl border border-border p-4"><p className="text-sm text-subtext">{title}</p><p className="mt-1 font-bold text-ink">{value}</p></div>; }
function Section({ title, text }: { title: string; text: string }) { return <div className="mt-6"><h3 className="font-bold text-ink">{title}</h3><p className="mt-2 rounded-2xl bg-muted p-4 text-sm leading-6 text-subtext">{text}</p></div>; }
