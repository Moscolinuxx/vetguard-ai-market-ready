'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { getDiseases } from '@/lib/api';
import type { Disease } from '@/lib/types';

export default function DiseaseLibraryPage() {
  const [items, setItems] = useState<Disease[]>([]);
  useEffect(() => { getDiseases().then(setItems).catch(() => setItems([])); }, []);
  return <AppShell title="Disease Library" subtitle="Plain-language education for the five disease classes."><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map((disease) => <div key={disease.name} className="card p-6"><p className="text-xl font-bold text-ink">{disease.name}</p><p className="mt-1 text-sm font-semibold text-primary">{disease.type}</p><p className="mt-4 text-sm leading-6 text-subtext"><strong>Transmission:</strong> {disease.transmission}</p><div className="mt-4 flex flex-wrap gap-2">{disease.signs.map((sign) => <span key={sign} className="badge bg-primarySoft text-primary">{sign}</span>)}</div><p className="mt-4 text-sm leading-6 text-subtext"><strong>Prevention:</strong> {disease.prevention.join(', ')}.</p><p className="mt-4 rounded-2xl bg-muted p-4 text-sm leading-6 text-subtext"><strong>Action:</strong> {disease.action}</p></div>)}</div></AppShell>;
}
