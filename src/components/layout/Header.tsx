import { useLocation } from 'react-router-dom';
import { Bell, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/':             { title: 'Dashboard',          subtitle: 'Road network overview and analytics' },
  '/data':         { title: 'Data Manager',        subtitle: 'Manage road infrastructure records' },
  '/rankings':     { title: 'Maintenance Rankings', subtitle: 'TOPSIS-based priority rankings' },
  '/budget':       { title: 'Budget Simulation',   subtitle: 'Budget allocation and what-if analysis' },
  '/insights':     { title: 'Decision Insights',   subtitle: 'AI-generated data-driven recommendations' },
  '/methodology':  { title: 'Methodology',         subtitle: 'TOPSIS method and system documentation' },
};

export function Header() {
  const location = useLocation();
  const { dataSource, loadSample, roads } = useApp();
  const page = PAGE_TITLES[location.pathname] ?? { title: 'RoadSense', subtitle: '' };

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 className="text-lg font-bold text-slate-900">{page.title}</h1>
        <p className="text-xs text-slate-500 mt-0.5">{page.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Dataset badge */}
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full ${
            dataSource === 'sample'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-teal-100 text-teal-700'
          }`}
        >
          {dataSource === 'sample' ? '⚠ Sample Data' : '✓ User Data'}
        </span>

        {/* Reload sample */}
        {roads.length === 0 && (
          <button
            onClick={loadSample}
            className="btn-secondary text-xs py-1.5"
            title="Load sample dataset"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Load Sample
          </button>
        )}

        {/* Notification bell (decorative) */}
        <button
          className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
