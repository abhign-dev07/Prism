import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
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
  formatPercent,
} from '../components/UI.jsx';

export function CampaignDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCampaignDetails(id);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <EmptyState title="Campaign not found" />;

  const totals = data.metrics?.totals || {};
  const ratios = data.metrics?.ratios || {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Campaign Spend" value={formatCurrency(totals.spend)} accent="blue" />
        <MetricCard title="Business Outcomes" value={formatNumber(totals.outcomes)} accent="green" />
        <MetricCard title="Cost / Outcome" value={formatCurrency(ratios.costPerOutcome)} accent="violet" />
        <MetricCard
          title="ROAS"
          value={ratios.roas !== null && ratios.roas !== undefined ? `${ratios.roas.toFixed(2)}x` : '—'}
          accent="amber"
        />
      </div>

      {/* Ad Comparisons */}
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-slate-100 mb-3">Advertisement Comparisons</h2>
        {data.adComparisons?.length === 0 ? (
          <p className="text-xs text-slate-500">No ad-level breakdown available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                  <th className="py-2 px-3">Ad ID</th>
                  <th className="py-2 px-3">Spend</th>
                  <th className="py-2 px-3">CTR</th>
                  <th className="py-2 px-3">Outcomes</th>
                  <th className="py-2 px-3">ROAS</th>
                  <th className="py-2 px-3">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.adComparisons.map((ad) => (
                  <tr key={ad.key}>
                    <td className="py-2.5 px-3 font-medium text-slate-200">{ad.key}</td>
                    <td className="py-2.5 px-3 tabular-nums">{formatCurrency(ad.metrics?.totals?.spend)}</td>
                    <td className="py-2.5 px-3 tabular-nums">{formatPercent(ad.metrics?.ratios?.ctr)}</td>
                    <td className="py-2.5 px-3 tabular-nums">{formatNumber(ad.metrics?.totals?.outcomes)}</td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {ad.metrics?.ratios?.roas ? `${ad.metrics.ratios.roas.toFixed(2)}x` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-400">
                      {(ad.evidenceRefs || []).slice(0, 2).join(', ') || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Market Comparisons */}
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-slate-100 mb-3">Market Comparisons</h2>
        {data.marketComparisons?.length === 0 ? (
          <p className="text-xs text-slate-500">No market-level breakdown available.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.marketComparisons.map((m) => (
              <div key={m.key} className="p-3 rounded bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">{m.key}</span>
                  <StatusBadge
                    status={m.metrics?.dataQuality?.insufficientEvidence ? 'warning' : 'ok'}
                    label={m.metrics?.dataQuality?.insufficientEvidence ? 'Low Data' : 'Verified'}
                  />
                </div>
                <div className="text-xs text-slate-400 mt-2 space-y-1">
                  <div>Spend: {formatCurrency(m.metrics?.totals?.spend)}</div>
                  <div>Outcomes: {formatNumber(m.metrics?.totals?.outcomes)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

