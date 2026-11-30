import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, ScatterChart, Scatter,
} from 'recharts';
import {
  MapPin, AlertTriangle, TrendingUp, DollarSign,
  Activity, Layers, Flag, Shield,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KpiCard } from '../components/ui/KpiCard';
import { SectionCard } from '../components/ui/SectionCard';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency, formatNumber } from '../lib/utils';
import { computeStats } from '../lib/topsis';
import { useMemo } from 'react';

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#ef4444',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#22c55e',
};

const CHART_COLORS = ['#0D9488', '#3b82f6', '#8b5cf6', '#f97316', '#ec4899'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs">
        {label && <p className="font-semibold text-slate-800 mb-1">{label}</p>}
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color ?? p.fill }}>
            {p.name}: <span className="font-medium">{p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ScatterTooltip = ({ active, payload }: any) => {
  if (active && payload?.length) {
    const d = payload[0]?.payload;
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs space-y-0.5">
        <p className="font-semibold text-slate-800 mb-1">{d?.name}</p>
        <p className="text-slate-600">Damage Severity: <span className="font-medium">{d?.x}</span></p>
        <p className="text-slate-600">Accident Risk: <span className="font-medium">{d?.y}</span></p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { roads, topsisResult, budget } = useApp();
  const stats = useMemo(() => computeStats(roads), [roads]);
  const { results } = topsisResult;

  // KPI: high priority roads
  const highPriority = results.filter(r => r.priority === 'Critical' || r.priority === 'High').length;

  // Chart: priority distribution
  const priorityDist = useMemo(() => {
    const counts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    results.forEach(r => { counts[r.priority] = (counts[r.priority] ?? 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [results]);

  // Chart: district damage bar chart
  const districtDamage = useMemo(() => {
    const agg: Record<string, { total: number; count: number }> = {};
    roads.forEach(r => {
      if (!agg[r.district]) agg[r.district] = { total: 0, count: 0 };
      agg[r.district].total += r.damageSeverity;
      agg[r.district].count += 1;
    });
    return Object.entries(agg).map(([district, v]) => ({
      district,
      avgDamage: parseFloat((v.total / v.count).toFixed(1)),
      roadCount: v.count,
    })).sort((a, b) => b.avgDamage - a.avgDamage);
  }, [roads]);

  // Chart: traffic by district
  const districtTraffic = useMemo(() => {
    const agg: Record<string, { total: number; count: number }> = {};
    roads.forEach(r => {
      if (!agg[r.district]) agg[r.district] = { total: 0, count: 0 };
      agg[r.district].total += r.dailyTrafficVolume;
      agg[r.district].count += 1;
    });
    return Object.entries(agg).map(([district, v]) => ({
      district,
      avgTraffic: Math.round(v.total / v.count),
    })).sort((a, b) => b.avgTraffic - a.avgTraffic);
  }, [roads]);

  // Chart: cost by district
  const districtCosts = useMemo(() =>
    Object.entries(stats.districtCosts)
      .map(([district, cost]) => ({
        district,
        cost: parseFloat((cost / 1_000_000_000).toFixed(1)),
      }))
      .sort((a, b) => b.cost - a.cost),
  [stats.districtCosts]);

  // Chart: damage vs accident scatter
  const scatterData = useMemo(() =>
    roads.map(r => ({
      x: r.damageSeverity,
      y: r.accidentRiskScore,
      name: r.name,
    })),
  [roads]);

  // Chart: top 10 ranking
  const top10 = results.slice(0, 10).map(r => ({
    name: r.roadName.replace('Jl. ', ''),
    score: parseFloat((r.preferenceScore * 100).toFixed(1)),
    priority: r.priority,
  }));

  if (roads.length === 0) {
    return (
      <EmptyState
        title="No road data available"
        description="Load the sample dataset or add your own road records to view the dashboard."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <KpiCard
          title="Road Segments"
          value={stats.totalSegments}
          subtitle="Monitored"
          icon={Layers}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <KpiCard
          title="Network Length"
          value={`${formatNumber(stats.totalLengthKm)} km`}
          subtitle="Total"
          icon={MapPin}
          iconColor="text-teal-600"
          iconBg="bg-teal-50"
        />
        <KpiCard
          title="Severely Damaged"
          value={stats.severelyDamaged}
          subtitle="Severity ≥ 70"
          icon={AlertTriangle}
          iconColor="text-red-600"
          iconBg="bg-red-50"
          trend="up"
          trendLabel="Needs attention"
        />
        <KpiCard
          title="High Priority"
          value={highPriority}
          subtitle="Critical + High"
          icon={Flag}
          iconColor="text-orange-600"
          iconBg="bg-orange-50"
        />
        <KpiCard
          title="Maintenance Cost"
          value={formatCurrency(stats.totalMaintenanceCost)}
          subtitle="Total estimated"
          icon={DollarSign}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
        <KpiCard
          title="Budget Available"
          value={formatCurrency(budget)}
          subtitle="Current simulation"
          icon={Activity}
          iconColor="text-teal-600"
          iconBg="bg-teal-50"
        />
      </div>

      {/* Row 2: Priority pie + District damage bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Priority Distribution" subtitle="Road segments by maintenance urgency">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={priorityDist}
                cx="50%"
                cy="50%"
                outerRadius={90}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={false}
              >
                {priorityDist.map((entry) => (
                  <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} />
            </PieChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Avg. Damage Severity by District" subtitle="Higher score = more severe damage">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={districtDamage} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="district" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="avgDamage" name="Avg Damage" radius={[4, 4, 0, 0]}>
                {districtDamage.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      {/* Row 3: Traffic + Cost by district */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Avg. Daily Traffic by District" subtitle="Vehicles per day (average)">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={districtTraffic} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="district" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} formatter={(v: any) => [typeof v === 'number' ? v.toLocaleString() : v, 'Avg Traffic']} />
              <Bar dataKey="avgTraffic" name="Avg Traffic" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Total Maintenance Cost by District" subtitle="Estimated cost in billion IDR">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={districtCosts} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="district" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}B`} />
              <Tooltip content={<CustomTooltip />} formatter={(v: any) => [`${typeof v === 'number' ? v : v}B IDR`, 'Total Cost']} />
              <Bar dataKey="cost" name="Total Cost (B IDR)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      {/* Row 4: Scatter damage vs accident + Top 10 rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Damage Severity vs Accident Risk" subtitle="Correlation between road damage and accident risk">
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" dataKey="x" name="Damage Severity" domain={[0, 100]} tick={{ fontSize: 11 }} label={{ value: 'Damage Severity', position: 'insideBottom', offset: -5, fontSize: 11 }} />
              <YAxis type="number" dataKey="y" name="Accident Risk" domain={[0, 100]} tick={{ fontSize: 11 }} label={{ value: 'Accident Risk', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<ScatterTooltip />} />
              <Scatter data={scatterData} fill="#0D9488" fillOpacity={0.7} />
            </ScatterChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Top 10 Maintenance Priorities" subtitle="TOPSIS preference score (%)">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={top10} layout="vertical" barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} formatter={(v: any) => [`${v}%`, 'Score']} />
              <Bar dataKey="score" name="Score" radius={[0, 4, 4, 0]}>
                {top10.map((entry, i) => (
                  <Cell key={i} fill={PRIORITY_COLORS[entry.priority]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      {/* Avg stats summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Damage Severity', value: formatNumber(stats.avgDamageSeverity), icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Avg Daily Traffic',   value: `${(stats.avgTraffic/1000).toFixed(1)}K/day`, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Avg Accident Risk',   value: formatNumber(stats.avgAccidentRisk), icon: Shield, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Total Segments',      value: stats.totalSegments, icon: Layers, color: 'text-teal-600', bg: 'bg-teal-50' },
        ].map(item => (
          <div key={item.label} className="card flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center flex-shrink-0`}>
              <item.icon className={`w-4 h-4 ${item.color}`} />
            </div>
            <div>
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="text-lg font-bold text-slate-900">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
