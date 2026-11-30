import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { RefreshCw, Info, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SectionCard } from '../components/ui/SectionCard';
import { PriorityBadge, ScoreBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { CRITERIA, DEFAULT_WEIGHTS } from '../constants';
import type { TopsisWeights } from '../types';
import { formatCurrency, getPriorityColor } from '../lib/utils';

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#ef4444',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#22c55e',
};

function WeightSlider({
  label, weight, onChange, description,
}: { label: string; weight: number; onChange: (v: number) => void; description: string }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-medium text-slate-700 flex-1 mr-2">{label}</label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            value={weight}
            min={0}
            max={100}
            onChange={e => onChange(Math.min(100, Math.max(0, Number(e.target.value))))}
            className="w-16 px-2 py-1 text-sm text-right border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <span className="text-xs text-slate-500">%</span>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={weight}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-teal-600"
      />
      <p className="text-xs text-slate-400 mt-1">{description}</p>
    </div>
  );
}

export default function RankingsPage() {
  const { roads, topsisResult, weights, setWeights, resetWeights } = useApp();
  const { results, idealPositive, idealNegative } = topsisResult;

  const [localWeights, setLocalWeights] = useState<TopsisWeights>({ ...weights });
  const [showDetails, setShowDetails] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const totalWeight = Object.values(localWeights).reduce((s, v) => s + v, 0);
  const weightValid = Math.abs(totalWeight - 100) < 0.01;

  const setW = (key: keyof TopsisWeights, value: number) => {
    setLocalWeights(w => ({ ...w, [key]: value }));
    setDirty(true);
  };

  const applyWeights = () => {
    if (weightValid) {
      setWeights(localWeights);
      setDirty(false);
    }
  };

  const handleReset = () => {
    setLocalWeights({ ...DEFAULT_WEIGHTS });
    resetWeights();
    setDirty(false);
  };

  // Chart data: top 15
  const chartData = results.slice(0, 15).map(r => ({
    name: r.roadName.replace('Jl. ', '').substring(0, 15),
    score: parseFloat((r.preferenceScore * 100).toFixed(1)),
    priority: r.priority,
  }));

  if (roads.length === 0) {
    return (
      <EmptyState
        title="No data to rank"
        description="Add road records to see TOPSIS rankings."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Weight Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <SectionCard
            title="Criterion Weights"
            subtitle="Adjust importance of each criterion (must total 100%)"
            action={
              <button className="btn-secondary text-xs py-1" onClick={handleReset}>
                <RefreshCw className="w-3.5 h-3.5" /> Reset
              </button>
            }
          >
            <div className="space-y-5">
              {CRITERIA.map(c => (
                <WeightSlider
                  key={c.id}
                  label={`${c.label} (${c.type === 'benefit' ? '↑ Benefit' : '↓ Cost'})`}
                  weight={localWeights[c.id]}
                  onChange={v => setW(c.id, v)}
                  description={c.description}
                />
              ))}

              {/* Weight total */}
              <div className={`flex items-center justify-between p-3 rounded-lg ${
                weightValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-center gap-2 text-sm">
                  {!weightValid && <AlertCircle className="w-4 h-4 text-red-500" />}
                  <span className={`font-medium ${weightValid ? 'text-green-700' : 'text-red-700'}`}>
                    Total: {totalWeight.toFixed(1)}%
                  </span>
                </div>
                <button
                  className="btn-primary text-xs py-1.5"
                  onClick={applyWeights}
                  disabled={!weightValid || !dirty}
                >
                  Apply
                </button>
              </div>

              {!weightValid && (
                <p className="text-xs text-red-600">
                  Weights must sum to exactly 100%. Current total: {totalWeight.toFixed(1)}%
                </p>
              )}

              {/* Ideal solutions info */}
              <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600 space-y-1">
                <p className="font-semibold text-slate-700 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Ideal Solutions (applied weights)
                </p>
                {CRITERIA.map(c => (
                  <div key={c.id} className="flex justify-between">
                    <span className="text-slate-500">{c.label.substring(0, 20)}</span>
                    <span className="tabular-nums">
                      A+: {(idealPositive[c.id] * 100).toFixed(3)} |
                      A−: {(idealNegative[c.id] * 100).toFixed(3)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Rankings chart */}
        <div className="lg:col-span-2">
          <SectionCard title="Maintenance Priority Ranking" subtitle="TOPSIS preference score — higher score = higher priority">
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={chartData} layout="vertical" barCategoryGap="20%" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} tickFormatter={v => `${v}%`} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v: any) => [`${v}%`, 'Score']} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={PRIORITY_COLORS[entry.priority]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 mt-3 text-xs">
              {Object.entries(PRIORITY_COLORS).map(([p, c]) => (
                <div key={p} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                  <span className="text-slate-600">{p}</span>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Results Table */}
      <SectionCard
        title={`Full Rankings — ${results.length} Roads`}
        subtitle="Click a row to see TOPSIS calculation details"
      >
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['Rank', 'Road Name', 'District', 'Damage', 'Traffic', 'Accident', 'Access.', 'Score', 'Priority', 'Cost', 'Action'].map(h => (
                  <th key={h} className="table-header first:pl-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map(r => (
                <>
                  <tr
                    key={r.roadId}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => setShowDetails(showDetails === r.roadId ? null : r.roadId)}
                  >
                    <td className="table-cell pl-0">
                      <div className="flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center`}
                          style={{ backgroundColor: getPriorityColor(r.priority) }}>
                          {r.rank}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell font-medium text-slate-800 max-w-[160px]">
                      <div className="truncate">{r.roadName}</div>
                    </td>
                    <td className="table-cell text-xs">{r.district}</td>
                    <td className="table-cell tabular-nums">{r.damageSeverity}</td>
                    <td className="table-cell tabular-nums">{(r.dailyTrafficVolume / 1000).toFixed(1)}K</td>
                    <td className="table-cell tabular-nums">{r.accidentRiskScore}</td>
                    <td className="table-cell tabular-nums">{r.publicAccessibility}</td>
                    <td className="table-cell"><ScoreBadge score={r.preferenceScore} /></td>
                    <td className="table-cell"><PriorityBadge priority={r.priority} /></td>
                    <td className="table-cell text-xs tabular-nums">{formatCurrency(r.maintenanceCost)}</td>
                    <td className="table-cell text-xs text-teal-600">
                      {showDetails === r.roadId ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </td>
                  </tr>
                  {/* Detail row */}
                  {showDetails === r.roadId && (
                    <tr key={`${r.roadId}-detail`} className="bg-slate-50">
                      <td colSpan={11} className="px-6 py-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                          <div>
                            <p className="font-semibold text-slate-700 mb-2">Recommended Action</p>
                            <p className="text-slate-600 bg-white border border-slate-200 rounded-lg p-2">{r.recommendedAction}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-700 mb-2">Weighted Normalized Values</p>
                            <div className="space-y-1 text-slate-600">
                              <div className="flex justify-between"><span>Damage:</span><span className="tabular-nums">{r.weightedDamage.toFixed(5)}</span></div>
                              <div className="flex justify-between"><span>Traffic:</span><span className="tabular-nums">{r.weightedTraffic.toFixed(5)}</span></div>
                              <div className="flex justify-between"><span>Accident:</span><span className="tabular-nums">{r.weightedAccident.toFixed(5)}</span></div>
                              <div className="flex justify-between"><span>Accessibility:</span><span className="tabular-nums">{r.weightedAccessibility.toFixed(5)}</span></div>
                              <div className="flex justify-between"><span>Cost:</span><span className="tabular-nums">{r.weightedCost.toFixed(5)}</span></div>
                            </div>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-700 mb-2">Distance Calculations</p>
                            <div className="space-y-1 text-slate-600">
                              <div className="flex justify-between"><span>Distance to A+ (D+):</span><span className="tabular-nums">{r.distancePositive.toFixed(5)}</span></div>
                              <div className="flex justify-between"><span>Distance to A− (D−):</span><span className="tabular-nums">{r.distanceNegative.toFixed(5)}</span></div>
                              <div className="flex justify-between font-semibold text-teal-700"><span>Preference Score:</span><span className="tabular-nums">{r.preferenceScore.toFixed(5)}</span></div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>

        {/* Priority level explanation */}
        <div className="mt-5 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
          <p className="font-semibold text-slate-700 mb-2">Priority Classification (Illustrative Thresholds)</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { p: 'Critical', t: 'Score ≥ 0.75', color: 'text-red-600' },
              { p: 'High',     t: '0.50 ≤ Score < 0.75', color: 'text-orange-600' },
              { p: 'Medium',   t: '0.25 ≤ Score < 0.50', color: 'text-yellow-600' },
              { p: 'Low',      t: 'Score < 0.25', color: 'text-green-600' },
            ].map(item => (
              <div key={item.p} className={`font-medium ${item.color}`}>
                {item.p}: <span className="font-normal text-slate-500">{item.t}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-slate-400">
            ⚠ These thresholds are illustrative assumptions for demonstration purposes. Official classification requires professional engineering assessment.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
