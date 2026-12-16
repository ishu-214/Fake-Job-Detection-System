import { useEffect, useState } from 'react';
import { ShieldAlert, AlertTriangle, Radio, Trash2 } from 'lucide-react';
import api from '../api/client';

export default function ThreatFeedPage() {
  const [data, setData] = useState({ confirmedScams: [], highRiskScans: [] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/jobs/threat-feed')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load Threat Feed. Ensure backend is restarted.'))
      .finally(() => setLoading(false));
  }, []);

  const handleClearRecent = async () => {
    setError('');
    try {
      await api.delete('/jobs/threat-feed');
      setData((prev) => ({ ...prev, highRiskScans: [] }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clear recent detections.');
    }
  };

  if (loading) {
    return <div className="py-24 text-center text-slate-400">Loading Scam Threat Intelligence...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Radio className="w-6 h-6 text-rose-400" />
          Scam Intelligence &amp; Threat Feed
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Live directory of administrator-verified fraudulent postings and high-risk AI detections.
        </p>
      </div>
      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            Admin-Verified Fake Jobs ({data.confirmedScams?.length || 0})
          </h2>
          {(data.confirmedScams || []).length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No confirmed scam reports recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {data.confirmedScams.map((s) => (
                <div key={s._id} className="p-4 rounded-xl bg-slate-950/80 border border-rose-500/25 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white">{s.jobTitle}</p>
                    <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 text-[10px] font-bold uppercase">
                      VERIFIED FAKE
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {s.companyName || 'Unknown company'} • {s.contactEmail || 'No email'}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">{s.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Recent High-Risk AI Detections ({data.highRiskScans?.length || 0})
            </h2>
            {(data.highRiskScans || []).length > 0 && (
              <button
                onClick={handleClearRecent}
                className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Recent
              </button>
            )}
          </div>
          {(data.highRiskScans || []).length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No high-risk AI detections yet.</p>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {data.highRiskScans.map((h) => (
                <div key={h._id} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{h.title}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {h.companyName || 'Unknown company'} • {h.contactEmail || 'No email'}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-mono font-semibold shrink-0">
                    {h.fakeProbability}% FAKE
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
