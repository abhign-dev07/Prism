import React, { useEffect, useState } from 'react';
import { Play, Download } from 'lucide-react';
import { api } from '../services/api.js';
import { Card, StatusBadge, LoadingState, ErrorState, EmptyState } from '../components/UI.jsx';

export function RequestsPage() {
  const [data, setData] = useState({ requests: [], briefs: [] });
  const [batchResult, setBatchResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getRequests();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRunBatch = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await api.runBatch();
      setBatchResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-400">
          {data.requests.length} marketing requests · {data.briefs.length} client briefs
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRunBatch}
            disabled={running}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium rounded flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5" />
            {running ? 'Running Batch...' : 'Run Batch Pipeline'}
          </button>
          <a
            href={api.getOutputCsvUrl()}
            download="prism_output.csv"
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded border border-slate-700 flex items-center gap-2"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </a>
        </div>
      </div>

      {batchResult && (
        <Card className="p-4 border-emerald-500/30 bg-emerald-500/5 text-xs text-emerald-300">
          Batch completed: processed {batchResult.processedCount} requests. Output saved to{' '}
          <code>{batchResult.csvPath}</code>.
        </Card>
      )}

      {data.requests.length === 0 ? (
        <EmptyState
          title="No marketing requests found"
          description="Place marketing request CSV/JSON files in DATA_DIR to process them."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.requests.map((r, idx) => (
                <tr key={r.request_id || r.id || idx}>
                  <td className="py-3 px-4 font-medium text-slate-200">
                    {r.request_id || r.requestId || r.id || `req_${idx + 1}`}
                  </td>
                  <td className="py-3 px-4 text-slate-300">{r.client_id || r.clientId || r.client || '—'}</td>
                  <td className="py-3 px-4 tabular-nums">{r.budget ?? '—'}</td>
                  <td className="py-3 px-4 text-xs text-slate-400">
                    {r._sourceFile}:{r._sourceRow}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={r.status || 'pending'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

