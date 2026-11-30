import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  Trophy,
  Wallet,
  Lightbulb,
  BookOpen,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  { to: '/',          label: 'Dashboard',     icon: LayoutDashboard },
  { to: '/data',      label: 'Data Manager',  icon: Database },
  { to: '/rankings',  label: 'Rankings',      icon: Trophy },
  { to: '/budget',    label: 'Budget Sim',    icon: Wallet },
  { to: '/insights',  label: 'Insights',      icon: Lightbulb },
  { to: '/methodology', label: 'Methodology', icon: BookOpen },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { roads, dataSource } = useApp();
  const location = useLocation();

  return (
    <aside
      className={`flex flex-col bg-[#0F172A] text-white transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      } min-h-screen flex-shrink-0`}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-700 ${collapsed ? 'justify-center' : ''}`}>
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
          <MapPin className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-sm font-bold text-white leading-none">RoadSense</div>
            <div className="text-xs text-slate-400 mt-0.5">DSS Platform</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const isActive = to === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Dataset status */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-slate-700">
          <div className="flex items-center gap-2 text-xs">
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${dataSource === 'sample' ? 'bg-yellow-400' : 'bg-teal-400'}`} />
            <span className="text-slate-400 truncate">
              {roads.length} roads · {dataSource === 'sample' ? 'Sample data' : 'User data'}
            </span>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="mx-2 mb-4 flex items-center justify-center py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors duration-150"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  );
}
