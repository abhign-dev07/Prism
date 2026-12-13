import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { api } from '../services/api.js';
import { Card, MetricCard, ErrorState, formatCurrency } from '../components/UI.jsx';

export function OptimizationPage() {
  const [totalBudget, setTotalBudget] = useState(1000);
  const [objective, setObjective] = useState('roas');
  const [minRoas, setMinRoas] = useState('');
  const [maxCpa, setMaxCpa] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRun = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const campaignsRes = await api.getCampaigns();
      const firstCampaign = campaignsRes.campaigns?.[0]?.key;
      let adComparisons = [];
      let adsMetadata = [];
      if (firstCampaign) {
        const details = await api.getCampaignDetails(firstCampaign);
        adComparisons = details.adComparisons || [];
        adsMetadata = details.ads || [];
      }

      const opt = await api.optimizeBudget({
        totalBudget: Number(totalBudget),
        adComparisons,
        adsMetadata,
        brief: { primary_objective: objective },
        constraints: {
          ...(minRoas !== '' ? { min_roas: Number(minRoas) } : {}),
          ...(maxCpa !== '' ? { max_cpa: Number(maxCpa) } : {}),
        },
      });
      setResult(opt);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <form onSubmit={handleRun} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Available Budget ($)</label>
            <input
              type="number"
              min="0"
              value={totalBudget}
              onChange={(e) => setTotalBudget(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Primary Objective</label>
            <select
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded text-slate-100"
            >
              <option value="roas">Maximize ROAS</option>
              <option value="cpa">Minimize CPA</option>
              <option value="outcomes">Maximize Outcomes</option>
              <option value="revenue">Maximize Revenue</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Min ROAS (optional)</label>
            <input
              type="number"
              step="0.1"
              value={minRoas}
              onChange={(e) => setMinRoas(e.target.value)}
              placeholder="e.g. 2.0"
              className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Max CPA (optional)</label>
            <input
              type="number"
              step="0.1"
              value={maxCpa}
              onChange={(e) => setMaxCpa(e.target.value)}
              placeholder="e.g. 50"
              className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            {loading ? 'Running...' : 'Run Optimization'}
          </button>
        </form>
      </Card>

      {error && <ErrorState message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard title="Available Budget" value={formatCurrency(result.availableBudget)} accent="blue" />
            <MetricCard title="Total Allocated" value={formatCurrency(result.totalAllocated)} accent="green" />
            <MetricCard title="Unallocated Budget" value={formatCurrency(result.unallocatedBudget)} accent="amber" />
          </div>

          <Card className="p-5">
            <h2 className="text-sm font-semibold text-slate-100 mb-2">Optimization Explanation</h2>
            <p className="text-xs text-slate-300 mb-4">{result.explanation}</p>

            {result.allocations?.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                      <th className="py-2 px-3">Ad ID</th>
                      <th className="py-2 px-3">Allocated Budget</th>
                      <th className="py-2 px-3">Score</th>
                      <th className="py-2 px-3">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {result.allocations.map((a) => (
                      <tr key={a.adId}>
                        <td className="py-2.5 px-3 font-medium text-slate-200">{a.adId}</td>
                        <td className="py-2.5 px-3 tabular-nums text-emerald-400">
                          {formatCurrency(a.allocatedBudget)}
                        </td>
                        <td className="py-2.5 px-3 tabular-nums">{a.score}</td>
                        <td className="py-2.5 px-3 text-xs text-slate-400">{a.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

