import { disclaimer } from '@/lib/constants';
export function DisclaimerCard() {
  return <div className="rounded-2xl border border-amber/30 bg-amberSoft p-4 text-sm leading-6 text-amber"><strong>Important:</strong> {disclaimer}</div>;
}
