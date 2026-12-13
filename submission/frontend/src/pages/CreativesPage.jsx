import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Video } from 'lucide-react';
import { api } from '../services/api.js';
import { Card, LoadingState, ErrorState, EmptyState, StatusBadge } from '../components/UI.jsx';

export function CreativesPage() {
  const [data, setData] = useState({ creatives: [], mediaAssets: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCreatives();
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

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const { creatives = [], mediaAssets = [] } = data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-slate-100 mb-3">Creative Metadata ({creatives.length})</h2>
        {creatives.length === 0 ? (
          <EmptyState
            title="No creative metadata found"
            description="Creative records from CSV/JSON/SQLite will appear here once loaded."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {creatives.map((c, idx) => (
              <Card key={c.creative_id || c.id || idx} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-100">
                    {c.creative_id || c.creativeId || c.id || `Creative #${idx + 1}`}
                  </span>
                  <StatusBadge status={c.status || 'active'} label={c.format || c.type || 'Creative'} />
                </div>
                {c.headline && <div className="text-xs font-medium text-blue-300">{c.headline}</div>}
                {c.copy && <p className="text-xs text-slate-400 line-clamp-3">{c.copy}</p>}
                <div className="text-[11px] text-slate-500 pt-1">
                  Source: {c._sourceFile}:{c._sourceRow}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-100 mb-3">Supplied Media Assets ({mediaAssets.length})</h2>
        {mediaAssets.length === 0 ? (
          <EmptyState
            title="No media assets found"
            description="Image and video files in DATA_DIR will be listed here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mediaAssets.map((m) => (
              <Card key={m.relativePath} className="p-3 flex items-center gap-3">
                <div className="p-2 rounded bg-slate-800 text-blue-400">
                  {m.type === 'video' ? <Video className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-200 truncate">{m.fileName}</div>
                  <div className="text-[11px] text-slate-500 truncate">{m.relativePath}</div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

