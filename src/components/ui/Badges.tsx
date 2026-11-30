import { getPriorityBgClass } from '../../lib/utils';
import type { PriorityLevel } from '../../types';

interface PriorityBadgeProps {
  priority: PriorityLevel;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return <span className={getPriorityBgClass(priority)}>{priority}</span>;
}

interface ScoreBadgeProps {
  score: number;
}

export function ScoreBadge({ score }: ScoreBadgeProps) {
  const pct = (score * 100).toFixed(1);
  const color =
    score >= 0.75 ? 'bg-red-100 text-red-700' :
    score >= 0.50 ? 'bg-orange-100 text-orange-700' :
    score >= 0.25 ? 'bg-yellow-100 text-yellow-700' :
    'bg-green-100 text-green-700';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${color}`}>
      {pct}%
    </span>
  );
}

interface SeverityBarProps {
  value: number;
  max?: number;
}

export function SeverityBar({ value, max = 100 }: SeverityBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  const color =
    value >= 80 ? 'bg-red-500' :
    value >= 60 ? 'bg-orange-500' :
    value >= 40 ? 'bg-yellow-500' :
    'bg-green-500';

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs tabular-nums text-slate-600 w-7 text-right">{value}</span>
    </div>
  );
}
