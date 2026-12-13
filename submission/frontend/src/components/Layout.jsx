import React, { useState } from 'react';
import { NavLink, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Megaphone,
  Image,
  Bot,
  SlidersHorizontal,
  FlaskConical,
  ShieldCheck,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/creatives', label: 'Creative Intelligence', icon: Image },
  { to: '/advisor', label: 'AI Advisor', icon: Bot },
  { to: '/optimization', label: 'Budget Optimization', icon: SlidersHorizontal },
  { to: '/experiments', label: 'Experiments', icon: FlaskConical },
  { to: '/evaluation', label: 'Evaluation Center', icon: ShieldCheck },
  { to: '/requests', label: 'Requests', icon: FileSpreadsheet },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES = {
  '/': 'Overview Dashboard',
  '/campaigns': 'Campaigns',
  '/creatives': 'Creative Intelligence',
  '/advisor': 'AI Advisor',
  '/optimization': 'Budget Optimization',
  '/experiments': 'Experiments',
  '/evaluation': 'Evaluation Center',
  '/requests': 'Marketing Requests',
  '/settings': 'Settings',
};

export function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isCampaignDetail = location.pathname.startsWith('/campaigns/');
  const pageTitle = isCampaignDetail
    ? 'Campaign Intelligence'
    : ROUTE_TITLES[location.pathname] || 'PRISM';

  return (
    <div className="min-h-screen flex bg-[#0B0F19] text-slate-100">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#0F172A] border-r border-slate-800/80 flex flex-col transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-7 h-7 rounded bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shrink-0 font-bold text-xs text-white">
              P
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <div className="text-sm font-semibold tracking-wide text-white">PRISM</div>
                <div className="text-[10px] text-slate-400">See beyond the clicks</div>
              </div>
            )}
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-2.5 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-500/15 text-blue-400 border border-blue-500/25'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                }`
              }
              title={collapsed ? label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="p-2 border-t border-slate-800/80 hidden lg:flex justify-end">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-14 px-4 lg:px-6 border-b border-slate-800/80 bg-[#0B0F19]/90 backdrop-blur sticky top-0 z-30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              {isCampaignDetail && (
                <div className="text-[11px] text-slate-400">
                  <Link to="/campaigns" className="hover:text-blue-400">Campaigns</Link> / Details
                </div>
              )}
              <h1 className="text-base font-semibold text-slate-100">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/settings"
              className="text-xs px-2.5 py-1.5 rounded bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 transition-colors"
            >
              System Status
            </Link>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

