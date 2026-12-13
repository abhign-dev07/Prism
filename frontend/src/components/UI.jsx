import React from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, Inbox } from 'lucide-react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-[#111827] border border-slate-800/80 rounded-lg ${className}`}>
      {children}
    </div>
  );
}

export function MetricCard({ title, value, subtitle, icon: Icon, trend, accent = 'blue' }) {
  const accentMap = {
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    violet: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
    green: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    red: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <Card className="p-4 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</span>
        {Icon && (
          <span className={`p-1.5 rounded-md border ${accentMap[accent] || accentMap.blue}`}>
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <div>
        <div className="text-2xl font-semibold text-slate-100 tabular-nums">{value}</div>
        {subtitle && <div className="text-xs text-slate-400 mt-1">{subtitle}</div>}
        {trend && <div className="text-xs text-emerald-400 mt-1">{trend}</div>}
      </div>
    </Card>
  );
}

export function StatusBadge({ status, label }) {
  const normalized = String(status || '').toLowerCase();
  let styles = 'bg-slate-800 text-slate-300 border-slate-700';
  if (['ok', 'completed', 'active', 'passed', 'positive_significant', 'true'].includes(normalized)) {
    styles = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  } else if (['warning', 'flagged', 'inconclusive', 'insufficient_sample_size'].includes(normalized)) {
    styles = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  } else if (['failed', 'error', 'paused', 'negative_significant', 'false'].includes(normalized)) {
    styles = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${styles}`}>
      {label || status || 'unknown'}
    </span>
  );
}

export function LoadingState({ message = 'Loading PRISM intelligence...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
      <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
      <span className="text-sm">{message}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Card className="p-6 border-rose-500/30 bg-rose-500/5 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
      <div className="flex-1">
        <h3 className="text-sm font-medium text-rose-300">Unable to load data</h3>
        <p className="text-xs text-slate-400 mt-1">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-3 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    </Card>
  );
}

export function EmptyState({ title = 'No data available', description }) {
  return (
    <Card className="p-10 flex flex-col items-center justify-center text-center gap-2">
      <Inbox className="w-8 h-8 text-slate-600" />
      <h3 className="text-sm font-medium text-slate-300">{title}</h3>
      {description && <p className="text-xs text-slate-500 max-w-md">{description}</p>}
    </Card>
  );
}

export function formatCurrency(val) {
  if (val === null || val === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatNumber(val, decimals = 0) {
  if (val === null || val === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: decimals,
  }).format(val);
}

export function formatPercent(val) {
  if (val === null || val === undefined) return '—';
  return `${(val * 100).toFixed(2)}%`;
}

