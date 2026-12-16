import { useState } from 'react';
import { Globe, ShieldCheck, AlertTriangle, ShieldAlert, Search } from 'lucide-react';
import api from '../api/client';

export default function DomainInspectorPage() {
  const [contactEmail, setContactEmail] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInspect = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await api.post('/tools/inspect-domain', { contactEmail, applicationUrl, companyName });
      setResult(res.data.inspection);
    } catch (err) {
      setError(err.response?.data?.message || 'Inspection failed.');
    } finally {
      setLoading(false);
    }
  };

  const badgeClass = {
    HIGH: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    MEDIUM: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    SAFE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Globe className="w-6 h-6 text-emerald-400" />
          URL &amp; Email Domain Inspector
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Quickly screen recruiter email addresses and application links for webmail spoofing, URL shorteners, raw IPs, and high-risk TLDs.
        </p>
      </div>

      <form onSubmit={handleInspect} className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Recruiter Contact Email *</label>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="e.g., hr.desk@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Stated Company Name *</label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Acme Solutions"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Application Portal URL *</label>
          <input
            type="text"
            required
            value={applicationUrl}
            onChange={(e) => setApplicationUrl(e.target.value)}
            placeholder="e.g., http://bit.ly/apply-fast"
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Inspecting...' : 'Inspect Domain & Link'}
        </button>
      </form>

      {result && (
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {result.riskScore >= 50 ? (
                <ShieldAlert className="w-7 h-7 text-rose-400" />
              ) : result.riskScore >= 25 ? (
                <AlertTriangle className="w-7 h-7 text-amber-400" />
              ) : (
                <ShieldCheck className="w-7 h-7 text-emerald-400" />
              )}
              <div>
                <p className="text-lg font-bold text-white">Verdict: {result.verdict}</p>
                <p className="text-xs text-slate-400">
                  Email Domain: {result.emailDomain || 'N/A'} • URL Host: {result.urlHost || 'N/A'}
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono text-sm text-white">
              Risk Score: {result.riskScore}/100
            </span>
          </div>

          <div className="space-y-2.5">
            {result.findings.map((f, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border shrink-0 ${badgeClass[f.severity] || ''}`}>
                  {f.severity}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{f.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{f.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
