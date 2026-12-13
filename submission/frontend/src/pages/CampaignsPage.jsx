import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../services/api.js';
import {
  Card,
  StatusBadge,
  LoadingState,
  ErrorState,
  EmptyState,
  formatCurrency,
  formatNumber,
  formatPercent,
} from '../components/UI.jsx';

export function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCampaigns();
      setCampaigns(res.campaigns || []);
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

  const filtered = campaigns.filter((c) =>
    String(c.key).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#111827] border border-slate-800 rounded-md text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <span className="text-xs text-slate-400">{filtered.length} campaigns</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No campaigns found"
          description="Try adjusting your search or load campaign performance data into DATA_DIR."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Campaign</th>
                <th className="py-3 px-4">Spend</th>
                <th className="py-3 px-4">Impressions</th>
                <th className="py-3 px-4">CTR</th>
                <th className="py-3 px-4">Outcomes</th>
                <th className="py-3 px-4">ROAS</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {filtered.map((c) => {
                const t = c.metrics?.totals || {};
                const r = c.metrics?.ratios || {};
                return (
                  <tr key={c.key} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-medium">
                      <Link
                        to={`/campaigns/${encodeURIComponent(c.key)}`}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        {c.key}
                      </Link>
                    </td>
                    <td className="py-3 px-4 tabular-nums">{formatCurrency(t.spend)}</td>
                    <td className="py-3 px-4 tabular-nums">{formatNumber(t.impressions)}</td>
                    <td className="py-3 px-4 tabular-nums">{formatPercent(r.ctr)}</td>
                    <td className="py-3 px-4 tabular-nums">{formatNumber(t.outcomes)}</td>
                    <td className="py-3 px-4 tabular-nums">
                      {r.roas !== null && r.roas !== undefined ? `${r.roas.toFixed(2)}x` : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        status={c.metrics?.dataQuality?.insufficientEvidence ? 'warning' : 'ok'}
                        label={c.metrics?.dataQuality?.insufficientEvidence ? 'Insufficient Data' : 'Active'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

