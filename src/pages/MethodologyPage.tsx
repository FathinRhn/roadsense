import { BookOpen, AlertTriangle } from 'lucide-react';
import { SectionCard } from '../components/ui/SectionCard';
import { CRITERIA, DEFAULT_WEIGHTS, PRIORITY_THRESHOLDS } from '../constants';

export default function MethodologyPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Introduction */}
      <div className="card">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-6 h-6 text-teal-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1">About RoadSense</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              RoadSense is a web-based Decision Support System (DSS) designed to assist local governments, public works departments, and urban planners in evaluating road conditions and determining road maintenance priorities. It implements the TOPSIS (Technique for Order Preference by Similarity to Ideal Solution) method for multi-criteria decision analysis.
            </p>
          </div>
        </div>

        <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">Important Disclaimer</p>
              <p>RoadSense is a demonstration and decision-support tool. The default criteria weights, classification thresholds, risk indicators, and synthetic sample data are <strong>illustrative assumptions for educational purposes only</strong>, not official government standards or engineering specifications. All maintenance decisions require professional engineering assessment, field verification, and compliance with applicable regulations.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Decision Criteria */}
      <SectionCard title="Decision Criteria" subtitle="Factors used to evaluate road maintenance priority">
        <div className="space-y-4">
          {CRITERIA.map(c => (
            <div key={c.id} className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl">
              <div className="flex-shrink-0">
                <div className={`text-xs font-bold px-2.5 py-1 rounded-full ${c.type === 'benefit' ? 'bg-teal-100 text-teal-700' : 'bg-purple-100 text-purple-700'}`}>
                  {c.type === 'benefit' ? '↑ Benefit' : '↓ Cost'}
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-800">{c.label}</p>
                  <span className="text-sm font-bold text-teal-700 tabular-nums flex-shrink-0">
                    {DEFAULT_WEIGHTS[c.id]}% default weight
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{c.description}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-3">
          * Default weights are illustrative assumptions. Users can adjust weights on the Rankings page to reflect their local context and policy priorities.
        </p>
      </SectionCard>

      {/* TOPSIS Method */}
      <SectionCard title="TOPSIS Calculation Process" subtitle="Step-by-step methodology">
        <div className="space-y-5">
          {[
            {
              step: '1',
              title: 'Decision Matrix Construction',
              body: 'Build an m×n matrix where m = number of road segments and n = number of criteria. Each cell contains the raw criterion value for that road.',
              formula: 'X = [xᵢⱼ] for i = 1..m roads, j = 1..n criteria',
            },
            {
              step: '2',
              title: 'Vector Normalization',
              body: 'Normalize each column by dividing each value by the Euclidean norm of that column, making values dimensionless and comparable across different scales.',
              formula: 'rᵢⱼ = xᵢⱼ / √(Σₖ xₖⱼ²)',
            },
            {
              step: '3',
              title: 'Weighted Normalization',
              body: 'Multiply each normalized value by its criterion weight to produce the weighted normalized decision matrix.',
              formula: 'vᵢⱼ = wⱼ × rᵢⱼ',
            },
            {
              step: '4',
              title: 'Ideal Solutions',
              body: 'Determine the Positive Ideal Solution (A⁺) and Negative Ideal Solution (A⁻). For benefit criteria, A⁺ = maximum, A⁻ = minimum. For cost criteria, A⁺ = minimum, A⁻ = maximum.',
              formula: 'A⁺ = {max vᵢⱼ if benefit; min vᵢⱼ if cost}\nA⁻ = {min vᵢⱼ if benefit; max vᵢⱼ if cost}',
            },
            {
              step: '5',
              title: 'Distance Calculations',
              body: 'Calculate the Euclidean distance of each alternative from both ideal solutions.',
              formula: 'D⁺ᵢ = √(Σⱼ (vᵢⱼ − A⁺ⱼ)²)\nD⁻ᵢ = √(Σⱼ (vᵢⱼ − A⁻ⱼ)²)',
            },
            {
              step: '6',
              title: 'Preference Score (Closeness Coefficient)',
              body: 'Calculate the relative closeness to the ideal solution. A higher score indicates higher priority for maintenance.',
              formula: 'Cᵢ = D⁻ᵢ / (D⁺ᵢ + D⁻ᵢ),   0 ≤ Cᵢ ≤ 1',
            },
            {
              step: '7',
              title: 'Ranking',
              body: 'Sort road segments in descending order of preference score. The road with Cᵢ closest to 1 has the highest maintenance priority.',
              formula: 'Rank by Cᵢ descending',
            },
          ].map(item => (
            <div key={item.step} className="flex gap-4">
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-teal-600 text-white text-sm font-bold flex items-center justify-center">
                {item.step}
              </div>
              <div className="flex-1 pt-1">
                <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.body}</p>
                <code className="block mt-2 text-xs font-mono text-teal-700 bg-teal-50 border border-teal-100 rounded-lg px-3 py-2 whitespace-pre-wrap">
                  {item.formula}
                </code>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Priority Classification */}
      <SectionCard title="Priority Classification" subtitle="Thresholds for maintenance urgency levels (illustrative)">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { level: 'Critical', range: `Score ≥ ${PRIORITY_THRESHOLDS.critical}`, color: 'border-red-200 bg-red-50', textColor: 'text-red-700', desc: 'Immediate action required. Road may need emergency closure or repair.' },
            { level: 'High',     range: `${PRIORITY_THRESHOLDS.high} ≤ Score < ${PRIORITY_THRESHOLDS.critical}`, color: 'border-orange-200 bg-orange-50', textColor: 'text-orange-700', desc: 'Major repair scheduled within 3 months.' },
            { level: 'Medium',   range: `${PRIORITY_THRESHOLDS.medium} ≤ Score < ${PRIORITY_THRESHOLDS.high}`, color: 'border-yellow-200 bg-yellow-50', textColor: 'text-yellow-700', desc: 'Routine maintenance planned within 6 months.' },
            { level: 'Low',      range: `Score < ${PRIORITY_THRESHOLDS.medium}`, color: 'border-green-200 bg-green-50', textColor: 'text-green-700', desc: 'Monitor condition. Preventive maintenance within 1 year.' },
          ].map(item => (
            <div key={item.level} className={`border rounded-xl p-4 ${item.color}`}>
              <p className={`text-sm font-bold ${item.textColor}`}>{item.level}</p>
              <p className={`text-xs font-mono mt-0.5 ${item.textColor} opacity-80`}>{item.range}</p>
              <p className="text-xs text-slate-600 mt-2">{item.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-3">
          ⚠ These thresholds are illustrative assumptions for demonstration. Official priority classification should be defined by qualified engineers using local standards and field data.
        </p>
      </SectionCard>

      {/* Budget Allocation */}
      <SectionCard title="Budget Allocation Methodology" subtitle="How maintenance funds are distributed">
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <p>
            RoadSense uses a <strong>greedy ranking-based heuristic</strong> for budget allocation. Projects are evaluated in descending TOPSIS preference score order. Each project is selected if its maintenance cost fits within the remaining available budget.
          </p>
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl text-xs text-orange-700">
            <p className="font-semibold mb-1">Important Limitation</p>
            <p>This is a heuristic approach, not an optimal solution. An optimal budget allocation would require integer programming (e.g., 0-1 knapsack optimization), which may select a different combination of projects to maximize total TOPSIS score within the budget. The greedy approach may leave small budget residuals if a high-cost priority project is encountered early in the allocation sequence.</p>
          </div>
        </div>
      </SectionCard>

      {/* Data Sources */}
      <SectionCard title="Data Sources and Sample Dataset" subtitle="Understanding the data used in RoadSense">
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <p>
            RoadSense includes a <strong>synthetic sample dataset of 20 road segments</strong> for demonstration purposes. The data includes fictional Indonesian road names across five districts (Pusat Kota, Timur, Barat, Utara, Selatan) with plausible but entirely fabricated values.
          </p>
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-xs text-yellow-700">
            <p className="font-semibold mb-1">Sample Data Disclaimer</p>
            <p>The sample dataset does not represent any real road network. Damage severity, accident risk scores, traffic volumes, and maintenance costs are illustrative and may not reflect actual engineering assessments or government standards. Users should replace this data with real, surveyed road infrastructure data for meaningful analysis.</p>
          </div>
          <p>
            Users can import their own data via CSV upload. See the <strong>Data Manager</strong> page for the CSV template format and import instructions.
          </p>
        </div>
      </SectionCard>

      {/* Assumptions */}
      <SectionCard title="Assumptions and Limitations">
        <div className="space-y-3">
          {[
            'Criterion weights reflect the relative importance of each factor. Default weights (Damage 30%, Traffic 25%, Accident 20%, Accessibility 15%, Cost 10%) are illustrative starting points.',
            'All criteria values are assumed to be measured on consistent, reliable scales. Inaccurate input data will produce unreliable rankings.',
            'The system does not account for road network connectivity, traffic diversion impacts, or interdependencies between road segments.',
            'Maintenance costs are point estimates. Actual costs depend on construction methods, materials, labor rates, site conditions, and procurement processes.',
            'The TOPSIS method treats all alternatives independently and does not model correlations or causal relationships between criteria.',
            'Rankings are sensitive to the composition of the dataset. Adding or removing roads will change all preference scores and rankings.',
            'This system is intended as a decision-support tool, not an automated decision-making system. All outputs should be reviewed by qualified professionals.',
          ].map((text, i) => (
            <div key={i} className="flex gap-3 text-xs text-slate-600">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-200 text-slate-500 text-xs font-semibold flex items-center justify-center">{i + 1}</span>
              <p className="leading-relaxed pt-0.5">{text}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Technology stack */}
      <SectionCard title="Technology Stack">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs text-slate-600">
          {[
            { name: 'React 19', role: 'Frontend framework' },
            { name: 'TypeScript', role: 'Application logic & DSS calculations' },
            { name: 'Vite', role: 'Build tool & dev server' },
            { name: 'Tailwind CSS v3', role: 'Responsive styling' },
            { name: 'Recharts', role: 'Interactive data visualizations' },
            { name: 'PapaParse', role: 'CSV parsing and export' },
            { name: 'React Router v7', role: 'Client-side navigation' },
            { name: 'React Context API', role: 'State management' },
            { name: 'localStorage', role: 'Browser-based persistence' },
            { name: 'Lucide React', role: 'Icon library' },
            { name: 'Vitest', role: 'Unit testing framework' },
          ].map(t => (
            <div key={t.name} className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="w-2 h-2 rounded-full bg-teal-500 flex-shrink-0" />
              <div>
                <p className="font-semibold text-slate-800">{t.name}</p>
                <p className="text-slate-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
