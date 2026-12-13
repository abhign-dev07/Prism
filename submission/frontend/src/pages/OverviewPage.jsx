import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Target, TrendingUp, AlertTriangle, Layers, Activity } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api } from '../services/api.js';
import {
  Card,
  MetricCard,
  StatusBadge,
  LoadingState,
  ErrorState,
  EmptyState,
  formatCurrency,
  formatNumber,
} from '../components/UI.jsx';

export function OverviewPage() {
  const [dashboard, setDashboard] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dash, camp] = await Promise.all([api.getDashboard(), api.getCampaigns()]);
      setDashboard(dash);
      setCampaigns(camp.campaigns || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const totals = dashboard?.overall?.totals || {};
  const ratios = dashboard?.overall?.ratios || {};
  const chartData = campaigns.map((c) => ({
    name: c.key,
    spend: c.metrics?.totals?.spend ?? 0,
    revenue: c.metrics?.totals?.revenue ?? 0,
    outcomes: c.metrics?.totals?.outcomes ?? 0,
  }));

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Spend"
          value={formatCurrency(totals.spend)}
          subtitle={`${dashboard?.campaignCount ?? 0} active campaigns`}
          icon={DollarSign}
          accent="blue"
        />
        <MetricCard
          title="Business Outcomes"
          value={formatNumber(totals.outcomes)}
          subtitle={`Conversions: ${formatNumber(totals.conversions)}`}
          icon={Target}
          accent="green"
        />
        <MetricCard
          title="Cost Per Outcome"
          value={formatCurrency(ratios.costPerOutcome)}
          subtitle={`ROAS: ${ratios.roas !== null && ratios.roas !== undefined ? ratios.roas.toFixed(2) + 'x' : '—'}`}
          icon={TrendingUp}
          accent="violet"
        />
        <MetricCard
          title="Marketing Requests"
          value={formatNumber(dashboard?.requestCount ?? 0)}
          subtitle={`${dashboard?.experimentCount ?? 0} experiments · ${dashboard?.creativeCount ?? 0} creatives`}
          icon={Layers}
          accent="amber"
        />
      </div>

      {/* Data quality / insufficiency warning */}
      {dashboard?.overall?.dataQuality?.insufficientEvidence && (
        <Card className="p-4 border-amber-500/30 bg-amber-500/5 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-xs text-slate-300">
            <span className="font-medium text-amber-300">Insufficient Evidence Detected: </span>
            No campaign performance data or business outcome records are currently loaded in{' '}
            <code className="text-amber-200">DATA_DIR</code>. Place challenge datasets in{' '}
            <code className="text-amber-200">./data</code> to populate live metrics.
          </div>
        </Card>
      )}

      {/* Chart + Campaign Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Campaign Spend vs. Revenue</h2>
              <p className="text-xs text-slate-400">Deterministic totals from backend performance records</p>
            </div>
            <Activity className="w-4 h-4 text-slate-500" />
          </div>
          {chartData.length === 0 ? (
            <EmptyState
              title="No campaign performance data"
              description="Once campaign performance CSV/JSON/SQLite files are loaded, spend and revenue comparisons will appear here."
            />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="spend" name="Spend" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="revenue" name="Revenue" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100 mb-3">Campaigns Snapshot</h2>
            {campaigns.length === 0 ? (
              <p className="text-xs text-slate-500">No campaigns found.</p>
            ) : (
              <div className="space-y-2.5">
                {campaigns.slice(0, 6).map((c) => (
                  <Link
                    key={c.key}
                    to={`/campaigns/${encodeURIComponent(c.key)}`}
                    className="flex items-center justify-between p-2.5 rounded bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 transition-colors"
                  >
                    <div>
                      <div className="text-xs font-medium text-slate-200">{c.key}</div>
                      <div className="text-[11px] text-slate-400">
                        Spend: {formatCurrency(c.metrics?.totals?.spend)}
                      </div>
                    </div>
                    <StatusBadge
                      status={c.metrics?.dataQuality?.insufficientEvidence ? 'warning' : 'ok'}
                      label={c.metrics?.dataQuality?.insufficientEvidence ? 'Low Data' : 'Verified'}
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link
            to="/campaigns"
            className="mt-4 text-xs text-blue-400 hover:text-blue-300 font-medium inline-block"
          >
            View all campaigns →
          </Link>
        </Card>
      </div>
    </div>
  );
}

