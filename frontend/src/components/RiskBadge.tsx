import type { RiskLevel } from '@/lib/types';

const styles: Record<RiskLevel, string> = {
  Low: 'bg-successSoft text-success',
  Moderate: 'bg-amberSoft text-amber',
  High: 'bg-dangerSoft text-danger',
  Emergency: 'bg-danger text-white'
};

export function RiskBadge({ level }: { level: RiskLevel | string }) {
  const key = (['Low', 'Moderate', 'High', 'Emergency'].includes(level) ? level : 'Low') as RiskLevel;
  return <span className={`badge ${styles[key]}`}>{level}</span>;
}
