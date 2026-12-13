import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { Card, StatusBadge, LoadingState, ErrorState } from '../components/UI.jsx';

export function SettingsPage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getHealth();
      setHealth(res);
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

  return (
    <div className="space-y-4 max-w-2xl">
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Backend & AI Provider Status</h2>
            <p className="text-xs text-slate-400">Live configuration reported by /api/health</p>
          </div>
          <StatusBadge status={health?.status} label={health?.status === 'ok' ? 'Connected' : 'Offline'} />
        </div>

        <div className="divide-y divide-slate-800/80 text-xs">
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-400">Service</span>
            <span className="text-slate-200 font-medium">{health?.service}</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-400">LLM Provider</span>
            <span className="text-slate-200 font-medium uppercase">{health?.llmProvider}</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span className="text-slate-400">Last Checked</span>
            <span className="text-slate-200">{health?.timestamp}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

