import { useMemo } from 'react';
import { AlertTriangle, TrendingUp, Lightbulb, CheckCircle, Info, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SectionCard } from '../components/ui/SectionCard';
import { PriorityBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { allocateBudget, computeStats } from '../lib/topsis';
import { formatCurrency } from '../lib/utils';
import type { InsightAlert } from '../types';

// ─── Insight generation engine ────────────────────────────────────────────────

function generateInsights(
  roads: ReturnType<typeof Array.prototype.map>,
  results: any[],
  budget: number,
  stats: ReturnType<typeof computeStats>,
): InsightAlert[] {
  const insights: InsightAlert[] = [];

  if (results.length === 0) return insights;

  // 1. Critical roads needing immediate action
  const criticalRoads = results.filter((r: any) => r.priority === 'Critical');
  if (criticalRoads.length > 0) {
    insights.push({
      id: 'critical-roads',
      type: 'critical',
      title: `${criticalRoads.length} Road(s) Require Immediate Attention`,
      description: `${criticalRoads.map((r: any) => r.roadName).join(', ')} have TOPSIS scores ≥ 0.75, indicating critical maintenance urgency. Emergency assessment is recommended.`,
      affectedRoads: criticalRoads.map((r: any) => r.roadName),
      metric: `${criticalRoads.length} critical`,
    });
  }

  // 2. High damage + high traffic combination
  const dangerousRoads = roads.filter((r: any) => r.damageSeverity >= 70 && r.dailyTrafficVolume >= 20000);
  if (dangerousRoads.length > 0) {
    insights.push({
      id: 'high-damage-traffic',
      type: 'critical',
      title: `${dangerousRoads.length} Severely Damaged Roads with High Traffic`,
      description: `${dangerousRoads.map((r: any) => r.name).join(', ')} combine high damage severity (≥70) with high daily traffic (≥20,000 vehicles). These pose compounding infrastructure and safety risks.`,
      affectedRoads: dangerousRoads.map((r: any) => r.name),
      metric: `${dangerousRoads.length} roads`,
    });
  }

  // 3. High accident risk
  const highRiskRoads = roads.filter((r: any) => r.accidentRiskScore >= 80);
  if (highRiskRoads.length > 0) {
    insights.push({
      id: 'high-accident-risk',
      type: 'warning',
      title: `${highRiskRoads.length} Road(s) with High Accident Risk`,
      description: `${highRiskRoads.map((r: any) => r.name).join(', ')} have accident risk scores ≥ 80. Safety engineering review and temporary traffic management measures may be warranted pending repair.`,
      affectedRoads: highRiskRoads.map((r: any) => r.name),
      metric: `Avg risk: ${(highRiskRoads.reduce((s: number, r: any) => s + r.accidentRiskScore, 0) / highRiskRoads.length).toFixed(0)}`,
    });
  }

  // 4. District with most critical roads
  const districtRankCount: Record<string, number> = {};
  results
    .filter((r: any) => r.priority === 'Critical' || r.priority === 'High')
    .forEach((r: any) => {
      districtRankCount[r.district] = (districtRankCount[r.district] ?? 0) + 1;
    });
  const topDistrict = Object.entries(districtRankCount).sort((a, b) => b[1] - a[1])[0];
  if (topDistrict) {
    insights.push({
      id: 'district-concentration',
      type: 'warning',
      title: `District "${topDistrict[0]}" Has the Most High-Priority Roads`,
      description: `${topDistrict[0]} has ${topDistrict[1]} Critical or High priority road segments. Targeted district-level maintenance programs may be more cost-efficient than individual project tendering.`,
      metric: `${topDistrict[1]} high-priority roads`,
    });
  }

  // 5. Budget gap — unfunded high-priority projects
  const { deferredProjects, fundingGap } = allocateBudget(results, budget);
  const criticalDeferred = deferredProjects.filter((r: any) => r.priority === 'Critical' || r.priority === 'High');
  if (criticalDeferred.length > 0) {
    insights.push({
      id: 'budget-gap',
      type: 'warning',
      title: `${criticalDeferred.length} High-Priority Project(s) Cannot Be Funded`,
      description: `With the current budget of ${formatCurrency(budget)}, ${criticalDeferred.length} Critical/High priority projects worth ${formatCurrency(criticalDeferred.reduce((s: number, r: any) => s + r.maintenanceCost, 0))} cannot be funded. Total funding gap: ${formatCurrency(fundingGap)}.`,
      affectedRoads: criticalDeferred.map((r: any) => r.roadName),
      metric: `Gap: ${formatCurrency(fundingGap)}`,
    });
  }

  // 6. Positive: low damage roads that only need monitoring
  const lowPriorityRoads = results.filter((r: any) => r.priority === 'Low');
  if (lowPriorityRoads.length > 0) {
    insights.push({
      id: 'low-priority-ok',
      type: 'success',
      title: `${lowPriorityRoads.length} Road(s) in Good Condition`,
      description: `${lowPriorityRoads.length} road(s) are classified as Low priority. These should be monitored through regular inspection cycles and preventive maintenance to avoid deterioration.`,
      metric: `${lowPriorityRoads.length} roads`,
    });
  }

  // 7. Budget adequacy assessment
  const totalCost = roads.reduce((s: number, r: any) => s + r.maintenanceCost, 0);
  const budgetRatio = budget / totalCost;
  if (budgetRatio < 0.3) {
    insights.push({
      id: 'budget-inadequate',
      type: 'warning',
      title: 'Available Budget Covers Less Than 30% of Total Maintenance Needs',
      description: `The current budget (${formatCurrency(budget)}) covers only ${(budgetRatio * 100).toFixed(0)}% of total estimated maintenance costs (${formatCurrency(totalCost)}). Consider phased multi-year maintenance planning and supplemental budget requests.`,
      metric: `${(budgetRatio * 100).toFixed(0)}% coverage`,
    });
  } else if (budgetRatio >= 0.8) {
    insights.push({
      id: 'budget-adequate',
      type: 'success',
      title: 'Budget Covers Most Maintenance Needs',
      description: `The available budget covers ${(budgetRatio * 100).toFixed(0)}% of total estimated maintenance costs, providing strong coverage for comprehensive road rehabilitation.`,
      metric: `${(budgetRatio * 100).toFixed(0)}% coverage`,
    });
  }

  // 8. Average damage level
  if (stats.avgDamageSeverity >= 65) {
    insights.push({
      id: 'high-avg-damage',
      type: 'warning',
      title: `Network-Wide Average Damage Severity is High (${stats.avgDamageSeverity.toFixed(0)})`,
      description: `The average road damage severity across all segments is ${stats.avgDamageSeverity.toFixed(1)}/100, suggesting widespread infrastructure deterioration. A systematic rehabilitation program is recommended.`,
      metric: `Avg: ${stats.avgDamageSeverity.toFixed(0)}/100`,
    });
  }

  return insights;
}

// ─── Alert Card ───────────────────────────────────────────────────────────────

const ALERT_STYLES: Record<string, { border: string; bg: string; icon: typeof AlertTriangle; iconColor: string; titleColor: string }> = {
  critical: { border: 'border-red-200',    bg: 'bg-red-50',    icon: AlertTriangle,  iconColor: 'text-red-500',    titleColor: 'text-red-800' },
  warning:  { border: 'border-orange-200', bg: 'bg-orange-50', icon: TrendingUp,     iconColor: 'text-orange-500', titleColor: 'text-orange-800' },
  info:     { border: 'border-blue-200',   bg: 'bg-blue-50',   icon: Info,           iconColor: 'text-blue-500',   titleColor: 'text-blue-800' },
  success:  { border: 'border-green-200',  bg: 'bg-green-50',  icon: CheckCircle,    iconColor: 'text-green-500',  titleColor: 'text-green-800' },
};

function AlertCard({ alert }: { alert: InsightAlert }) {
  const style = ALERT_STYLES[alert.type];
  const Icon = style.icon;

  return (
    <div className={`border rounded-xl p-4 ${style.border} ${style.bg}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${style.iconColor}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h3 className={`text-sm font-semibold ${style.titleColor}`}>{alert.title}</h3>
            {alert.metric && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${
                alert.type === 'critical' ? 'bg-red-100 text-red-700' :
                alert.type === 'warning'  ? 'bg-orange-100 text-orange-700' :
                alert.type === 'success'  ? 'bg-green-100 text-green-700' :
                'bg-blue-100 text-blue-700'
              }`}>{alert.metric}</span>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{alert.description}</p>
          {alert.affectedRoads && alert.affectedRoads.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {alert.affectedRoads.slice(0, 4).map(r => (
                <span key={r} className="text-xs bg-white/60 border border-current/20 px-2 py-0.5 rounded-full text-slate-600 truncate max-w-[180px]">
                  {r}
                </span>
              ))}
              {alert.affectedRoads.length > 4 && (
                <span className="text-xs text-slate-400">+{alert.affectedRoads.length - 4} more</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const { roads, topsisResult, budget } = useApp();
  const { results } = topsisResult;
  const stats = useMemo(() => computeStats(roads), [roads]);

  const insights = useMemo(
    () => generateInsights(roads, results, budget, stats),
    [roads, results, budget, stats],
  );

  if (roads.length === 0) {
    return (
      <EmptyState
        title="No data for analysis"
        description="Add road records to generate decision insights and recommendations."
        icon={<Lightbulb className="w-7 h-7 text-slate-400" />}
      />
    );
  }

  const critical = insights.filter(i => i.type === 'critical');
  const warnings = insights.filter(i => i.type === 'warning');
  const successes= insights.filter(i => i.type === 'success');
  const infoItems= insights.filter(i => i.type === 'info');

  // Top 5 priority roads for quick reference
  const top5 = results.slice(0, 5);

  // District summary
  const districtSummary = useMemo(() => {
    const agg: Record<string, { total: number; critical: number; high: number; cost: number }> = {};
    results.forEach((r: any) => {
      if (!agg[r.district]) agg[r.district] = { total: 0, critical: 0, high: 0, cost: 0 };
      agg[r.district].total += 1;
      if (r.priority === 'Critical') agg[r.district].critical += 1;
      if (r.priority === 'High')     agg[r.district].high += 1;
      agg[r.district].cost += r.maintenanceCost;
    });
    return Object.entries(agg)
      .map(([d, v]) => ({ district: d, ...v }))
      .sort((a, b) => b.critical - a.critical || b.high - a.high);
  }, [results]);

  return (
    <div className="space-y-6">
      {/* Summary badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Critical Alerts', count: critical.length,  color: 'bg-red-500',    icon: AlertTriangle },
          { label: 'Warnings',        count: warnings.length,  color: 'bg-orange-500', icon: TrendingUp },
          { label: 'Positive Notes',  count: successes.length, color: 'bg-green-500',  icon: CheckCircle },
          { label: 'Total Insights',  count: insights.length,  color: 'bg-teal-600',   icon: Lightbulb },
        ].map(item => (
          <div key={item.label} className="card flex items-center gap-3">
            <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <item.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="text-2xl font-bold text-slate-900">{item.count}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Insight cards */}
      <div className="space-y-6">
        {critical.length > 0 && (
          <SectionCard title="Critical Alerts" subtitle="Require immediate action">
            <div className="space-y-3">
              {critical.map(a => <AlertCard key={a.id} alert={a} />)}
            </div>
          </SectionCard>
        )}

        {warnings.length > 0 && (
          <SectionCard title="Warnings" subtitle="Require planning and attention">
            <div className="space-y-3">
              {warnings.map(a => <AlertCard key={a.id} alert={a} />)}
            </div>
          </SectionCard>
        )}

        {successes.length > 0 && (
          <SectionCard title="Positive Findings" subtitle="Segments in satisfactory condition">
            <div className="space-y-3">
              {successes.map(a => <AlertCard key={a.id} alert={a} />)}
            </div>
          </SectionCard>
        )}

        {infoItems.length > 0 && (
          <SectionCard title="Informational" subtitle="">
            <div className="space-y-3">
              {infoItems.map(a => <AlertCard key={a.id} alert={a} />)}
            </div>
          </SectionCard>
        )}
      </div>

      {/* Top 5 priority quick-reference */}
      <SectionCard title="Top 5 Priority Roads" subtitle="Immediate maintenance focus list">
        <div className="space-y-2">
          {top5.map((r: any, i: number) => (
            <div key={r.roadId} className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                {i + 1}
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 flex-shrink-0">
                <MapPin className="w-3.5 h-3.5" />
                <span className="text-xs">{r.district}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">{r.roadName}</p>
                <p className="text-xs text-slate-500 truncate">{r.recommendedAction}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <PriorityBadge priority={r.priority} />
                <span className="text-xs tabular-nums text-teal-700 font-medium">
                  {formatCurrency(r.maintenanceCost)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* District summary table */}
      <SectionCard title="District Maintenance Summary" subtitle="Prioritization breakdown by district">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['District', 'Total Roads', 'Critical', 'High', 'Est. Total Cost'].map(h => (
                  <th key={h} className="table-header first:pl-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {districtSummary.map(d => (
                <tr key={d.district} className="hover:bg-slate-50">
                  <td className="table-cell pl-0 font-medium text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {d.district}
                    </div>
                  </td>
                  <td className="table-cell tabular-nums">{d.total}</td>
                  <td className="table-cell">
                    {d.critical > 0 ? (
                      <span className="badge-critical">{d.critical}</span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="table-cell">
                    {d.high > 0 ? (
                      <span className="badge-high">{d.high}</span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="table-cell text-xs tabular-nums">{formatCurrency(d.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Methodology note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-700">
        <p className="font-semibold mb-1">About These Insights</p>
        <p>
          Insights are generated dynamically from TOPSIS rankings, budget analysis, and statistical rules applied to the current dataset.
          Thresholds used (e.g., damage ≥ 70, risk ≥ 80) are illustrative analytical assumptions, not official regulatory standards.
          All recommendations must be validated through professional engineering inspection and field surveys before implementation.
        </p>
      </div>
    </div>
  );
}
