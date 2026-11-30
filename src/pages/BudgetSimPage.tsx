import { useState, useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { DollarSign, TrendingDown, CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SectionCard } from '../components/ui/SectionCard';
import { PriorityBadge, ScoreBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { BUDGET_SCENARIOS } from '../constants';
import { allocateBudget } from '../lib/topsis';
import { formatCurrency, formatFullCurrency, formatPct } from '../lib/utils';

const DONUT_COLORS = { allocated: '#0D9488', remaining: '#e2e8f0', gap: '#ef4444' };

export default function BudgetSimPage() {
  const { roads, topsisResult, budget: globalBudget, setBudget } = useApp();
  const { results } = topsisResult;

  const [localBudget, setLocalBudget] = useState<string>(String(globalBudget));
  const [applyError, setApplyError] = useState('');

  const numericBudget = parseFloat(localBudget.replace(/,/g, '')) || 0;

  const allocation = useMemo(
    () => allocateBudget(results, numericBudget),
    [results, numericBudget],
  );

  const handleApplyBudget = () => {
    if (numericBudget <= 0) {
      setApplyError('Budget must be greater than 0');
      return;
    }
    setApplyError('');
    setBudget(numericBudget);
    setLocalBudget(String(numericBudget));
  };

  const donutData = [
    { name: 'Allocated', value: allocation.allocatedBudget },
    { name: 'Remaining', value: allocation.remainingBudget },
  ];

  const districtCostData = useMemo(() => {
    const agg: Record<string, { selected: number; deferred: number }> = {};
    [...allocation.selectedProjects, ...allocation.deferredProjects].forEach(r => {
      if (!agg[r.district]) agg[r.district] = { selected: 0, deferred: 0 };
    });
    allocation.selectedProjects.forEach(r => {
      agg[r.district].selected += r.maintenanceCost / 1_000_000_000;
    });
    allocation.deferredProjects.forEach(r => {
      agg[r.district].deferred += r.maintenanceCost / 1_000_000_000;
    });
    return Object.entries(agg).map(([district, v]) => ({
      district,
      selected: parseFloat(v.selected.toFixed(1)),
      deferred: parseFloat(v.deferred.toFixed(1)),
    }));
  }, [allocation]);

  if (roads.length === 0) {
    return (
      <EmptyState
        title="No data available"
        description="Add road records to run budget simulations."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Budget Input */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-900 mb-4">Configure Budget</h2>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
          <div className="flex-1 max-w-sm">
            <label className="label">Available Budget (IDR)</label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">Rp</span>
                <input
                  type="number"
                  value={localBudget}
                  onChange={e => { setLocalBudget(e.target.value); setApplyError(''); }}
                  min={0}
                  className="input-field pl-10"
                  placeholder="25000000000"
                />
              </div>
              <button className="btn-primary whitespace-nowrap" onClick={handleApplyBudget}>
                Apply
              </button>
            </div>
            {applyError && <p className="text-xs text-red-500 mt-1">{applyError}</p>}
            <p className="text-xs text-slate-400 mt-1">
              Current: {formatFullCurrency(numericBudget)}
            </p>
          </div>
        </div>

        {/* Preset scenarios */}
        <div className="mt-4">
          <p className="text-xs font-medium text-slate-600 mb-2">Preset Scenarios</p>
          <div className="flex flex-wrap gap-2">
            {BUDGET_SCENARIOS.map(s => (
              <button
                key={s.id}
                onClick={() => { setLocalBudget(String(s.budget)); setBudget(s.budget); setApplyError(''); }}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  numericBudget === s.budget
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-teal-500 hover:text-teal-600'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <p>
            <strong>Methodology Note:</strong> Budget allocation uses a greedy ranking-based heuristic — projects are selected in descending TOPSIS priority order until the budget is exhausted. This is not an optimal (integer programming) allocation. Some lower-cost, lower-priority projects may fit within the remaining budget after a costly high-priority project is skipped.
          </p>
        </div>
      </div>

      {/* KPI summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Available Budget',
            value: formatCurrency(numericBudget),
            icon: DollarSign,
            color: 'text-teal-600', bg: 'bg-teal-50',
          },
          {
            label: 'Allocated',
            value: formatCurrency(allocation.allocatedBudget),
            sub: `${formatPct(allocation.utilizationPct)} utilization`,
            icon: CheckCircle,
            color: 'text-green-600', bg: 'bg-green-50',
          },
          {
            label: 'Remaining Budget',
            value: formatCurrency(allocation.remainingBudget),
            icon: TrendingDown,
            color: 'text-blue-600', bg: 'bg-blue-50',
          },
          {
            label: 'Funding Gap',
            value: formatCurrency(allocation.fundingGap),
            sub: `${allocation.deferredProjects.length} deferred project(s)`,
            icon: XCircle,
            color: 'text-red-600', bg: 'bg-red-50',
          },
        ].map(item => (
          <div key={item.label} className="card flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center flex-shrink-0`}>
              <item.icon className={`w-5 h-5 ${item.color}`} />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{item.value}</p>
              {item.sub && <p className="text-xs text-slate-400">{item.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut */}
        <SectionCard title="Budget Utilization" subtitle={`${formatPct(allocation.utilizationPct)} of available budget allocated`}>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={100}
                dataKey="value"
                paddingAngle={2}
              >
                <Cell fill={DONUT_COLORS.allocated} />
                <Cell fill={DONUT_COLORS.remaining} />
              </Pie>
              <Tooltip formatter={(v: any) => [formatFullCurrency(typeof v === 'number' ? v : 0), '']} />
              <Legend iconType="circle" iconSize={8} />
            </PieChart>
          </ResponsiveContainer>
          <div className="text-center -mt-2 text-sm font-semibold text-slate-700">
            {formatPct(allocation.utilizationPct)} utilized
          </div>
        </SectionCard>

        {/* Stacked by district */}
        <SectionCard title="Cost by District" subtitle="Selected vs. deferred maintenance budget (B IDR)">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={districtCostData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="district" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}B`} />
              <Tooltip formatter={(v: any) => [`${v}B IDR`, '']} />
              <Legend iconType="circle" iconSize={8} />
              <Bar dataKey="selected" name="Selected" fill="#0D9488" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="deferred" name="Deferred" fill="#f97316" radius={[0, 0, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      {/* Selected projects */}
      <SectionCard
        title={`Selected Projects (${allocation.selectedProjects.length})`}
        subtitle="Projects funded within the available budget, in priority order"
      >
        {allocation.selectedProjects.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">
            No projects can be funded with the current budget. Try increasing the budget.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Rank', 'Road Name', 'District', 'Score', 'Priority', 'Cost', 'Action Required'].map(h => (
                    <th key={h} className="table-header first:pl-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allocation.selectedProjects.map(r => (
                  <tr key={r.roadId} className="hover:bg-green-50 transition-colors">
                    <td className="table-cell pl-0">
                      <div className="w-7 h-7 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center">
                        {r.rank}
                      </div>
                    </td>
                    <td className="table-cell font-medium text-slate-800">{r.roadName}</td>
                    <td className="table-cell text-xs">{r.district}</td>
                    <td className="table-cell"><ScoreBadge score={r.preferenceScore} /></td>
                    <td className="table-cell"><PriorityBadge priority={r.priority} /></td>
                    <td className="table-cell text-xs tabular-nums font-medium text-teal-700">
                      {formatCurrency(r.maintenanceCost)}
                    </td>
                    <td className="table-cell text-xs text-slate-600 max-w-[220px] truncate">{r.recommendedAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Deferred projects */}
      {allocation.deferredProjects.length > 0 && (
        <SectionCard
          title={`Deferred Projects (${allocation.deferredProjects.length})`}
          subtitle="Projects that exceed the available budget — funding gap highlighted"
        >
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4 flex items-start gap-2 text-xs text-orange-700">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <p>
              These {allocation.deferredProjects.length} project(s) could not be funded.
              Total funding gap: <strong>{formatCurrency(allocation.fundingGap)}</strong>.
              High-priority deferred roads should be escalated for emergency budget allocation.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Rank', 'Road Name', 'District', 'Score', 'Priority', 'Cost Needed', 'Status'].map(h => (
                    <th key={h} className="table-header first:pl-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allocation.deferredProjects.map(r => (
                  <tr key={r.roadId} className="hover:bg-orange-50 transition-colors">
                    <td className="table-cell pl-0">
                      <div className="w-7 h-7 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                        {r.rank}
                      </div>
                    </td>
                    <td className="table-cell font-medium text-slate-800">{r.roadName}</td>
                    <td className="table-cell text-xs">{r.district}</td>
                    <td className="table-cell"><ScoreBadge score={r.preferenceScore} /></td>
                    <td className="table-cell"><PriorityBadge priority={r.priority} /></td>
                    <td className="table-cell text-xs tabular-nums font-medium text-orange-700">
                      {formatCurrency(r.maintenanceCost)}
                    </td>
                    <td className="table-cell">
                      <span className="inline-flex items-center gap-1 text-xs text-orange-600 font-medium">
                        <XCircle className="w-3 h-3" /> Unfunded
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
}
