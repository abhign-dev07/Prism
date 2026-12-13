import React, { useState } from 'react';
import { Send, Bot, User, AlertTriangle } from 'lucide-react';
import { api } from '../services/api.js';
import { Card, StatusBadge } from '../components/UI.jsx';

export function AdvisorPage() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [clientId, setClientId] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!question.trim() && !clientId.trim() && !campaignId.trim()) return;

    const userMsg = {
      role: 'user',
      text: question.trim() || `Analyze client=${clientId || 'all'} campaign=${campaignId || 'all'}`,
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setLoading(true);
    setError(null);

    try {
      const res = await api.askAdvisor({
        question: userMsg.text,
        ...(clientId.trim() ? { client_id: clientId.trim() } : {}),
        ...(campaignId.trim() ? { campaign_id: campaignId.trim() } : {}),
      });
      setMessages((prev) => [...prev, { role: 'assistant', data: res }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-4">
      {/* Context filters */}
      <Card className="p-3 flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          placeholder="Client ID (optional)"
          className="px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
        <input
          type="text"
          value={campaignId}
          onChange={(e) => setCampaignId(e.target.value)}
          placeholder="Campaign ID (optional)"
          className="px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
        <span className="text-xs text-slate-500">Connected to POST /api/advisor</span>
      </Card>

      {/* Chat history */}
      <Card className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 gap-2">
            <Bot className="w-8 h-8 text-blue-400" />
            <p className="text-sm font-medium text-slate-200">PRISM AI Advisor</p>
            <p className="text-xs text-slate-500 max-w-md">
              Ask about campaign performance, budget allocation, or experiment results. Responses are grounded in backend evidence.
            </p>
          </div>
        ) : (
          messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-7 h-7 rounded bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-blue-400" />
                </div>
              )}
              <div
                className={`max-w-2xl rounded-lg p-3.5 text-sm ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 space-y-3'
                }`}
              >
                {m.role === 'user' ? (
                  <p>{m.text}</p>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-blue-400">PRISM Evidence Summary</span>
                      <StatusBadge
                        status={m.data.insufficientEvidence ? 'warning' : 'ok'}
                        label={m.data.insufficientEvidence ? 'Insufficient Evidence' : 'Evidence Verified'}
                      />
                    </div>
                    {m.data.insufficientEvidence && (
                      <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 p-2 rounded">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Insufficient outcome evidence in dataset for confident recommendations.</span>
                      </div>
                    )}
                    {m.data.llmSummary && (
                      <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans bg-slate-950/60 p-2.5 rounded border border-slate-800/80">
                        {m.data.llmSummary}
                      </pre>
                    )}
                    <div className="text-xs text-slate-400">
                      Evidence refs: {m.data.evidenceRefs?.length || 0} · Ads analyzed:{' '}
                      {m.data.adComparisons?.length || 0} · Experiments: {m.data.experiments?.length || 0}
                    </div>
                  </>
                )}
              </div>
              {m.role === 'user' && (
                <div className="w-7 h-7 rounded bg-slate-800 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          ))
        )}
        {loading && <div className="text-xs text-blue-400 animate-pulse">PRISM is investigating evidence...</div>}
        {error && <div className="text-xs text-rose-400">Error: {error}</div>}
      </Card>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask PRISM about campaign performance, ROAS, or budget allocation..."
          className="flex-1 px-4 py-2.5 text-sm bg-[#111827] border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
}

