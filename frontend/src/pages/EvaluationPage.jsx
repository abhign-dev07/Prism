import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api } from '../services/api.js';
import { Card, MetricCard, StatusBadge, ErrorState } from '../components/UI.jsx';

export function EvaluationPage() {
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runSampleCheck = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.evaluateResult({
        agentResult: { requestId: 'live_check', evidenceRefs: ['system:check'], insufficientEvidence: false },
        optimizationResult: {
          availableBudget: 1000,
          totalAllocated: 800,
          unallocatedBudget: 200,
          allocations: [{ adId: 'ad_1', allocatedBudget: 800, evidenceRefs: ['system:check'] }],
        },
      });
      setEvaluation(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Independent Evaluation Engine</h2>
          <p className="text-xs text-slate-400 mt-1">
            Validates evidence retrieval, budget non-overspend, unallocated math, and unsupported allocations.
          </p>
        </div>
        <button
          onClick={runSampleCheck}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium rounded flex items-center gap-2 shrink-0"
        >
          <ShieldCheck className="w-4 h-4" />
          {loading ? 'Evaluating...' : 'Run Evaluation Check'}
        </button>
      </Card>

      {error && <ErrorState message={error} />}

      {evaluation && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              title="Overall Status"
              value={evaluation.overallPassed ? 'PASSED' : 'FAILED'}
              accent={evaluation.overallPassed ? 'green' : 'red'}
            />
            <MetricCard title="Evaluation Score" value={`${(evaluation.score * 100).toFixed(0)}%`} accent="blue" />
            <MetricCard title="Checks Run" value={evaluation.checks?.length || 0} accent="violet" />
          </div>

          <Card className="p-5 space-y-2.5">
            {evaluation.checks.map((c) => (
              <div
                key={c.name}
                className="flex items-center justify-between p-3 rounded bg-slate-900/70 border border-slate-800"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-200">{c.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{c.detail}</div>
                </div>
                <StatusBadge status={c.passed ? 'passed' : 'failed'} label={c.passed ? 'Passed' : 'Failed'} />
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}

