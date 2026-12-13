import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { Card, StatusBadge, LoadingState, ErrorState, EmptyState, formatPercent } from '../components/UI.jsx';

export function ExperimentsPage() {
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getExperiments();
      setExperiments(res.experiments || []);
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

  if (experiments.length === 0) {
    return (
      <EmptyState
        title="No experiments found"
        description="A/B test and experiment records from DATA_DIR will appear here."
      />
    );
  }

  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
            <th className="py-3 px-4">Experiment ID</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Lift</th>
            <th className="py-3 px-4">p-value</th>
            <th className="py-3 px-4">Sample Size</th>
            <th className="py-3 px-4">Conclusion</th>
            <th className="py-3 px-4">Source</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {experiments.map((exp, idx) => (
            <tr key={exp.experimentId || idx} className="hover:bg-slate-800/40">
              <td className="py-3 px-4 font-medium text-slate-200">{exp.experimentId}</td>
              <td className="py-3 px-4"><StatusBadge status={exp.status} /></td>
              <td className="py-3 px-4 tabular-nums">{formatPercent(exp.lift)}</td>
              <td className="py-3 px-4 tabular-nums">{exp.pValue ?? '—'}</td>
              <td className="py-3 px-4 tabular-nums">{exp.sampleSize ?? '—'}</td>
              <td className="py-3 px-4"><StatusBadge status={exp.conclusion} /></td>
              <td className="py-3 px-4 text-xs text-slate-400">{exp.sourceRef}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

