import { useEffect, useState } from 'react';
import { Flag, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import api from '../api/client';

export default function ReportJobPage() {
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({
    jobTitle: '',
    companyName: '',
    applicationUrl: '',
    contactEmail: '',
    reason: '',
    description: '',
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReports = () => {
    api
      .get('/reports/mine')
      .then((res) => setReports(res.data.reports || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await api.post('/reports', form);
      setSuccess('Suspicious job report submitted for administrator review.');
      setForm({ jobTitle: '', companyName: '', applicationUrl: '', contactEmail: '', reason: '', description: '' });
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReport = async (id) => {
    setError('');
    try {
      await api.delete(`/reports/${id}`);
      setReports((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete report. Ensure backend is restarted.');
    }
  };

  const statusColors = {
    pending: 'bg-amber-500/15 text-amber-300',
    under_review: 'bg-sky-500/15 text-sky-300',
    verified_fake: 'bg-rose-500/15 text-rose-300',
    dismissed: 'bg-slate-700/40 text-slate-300',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Report Suspicious Job</h1>
        <p className="text-sm text-slate-400 mt-1">
          Help protect other job seekers by reporting fraudulent postings, advance-fee scams, or phishing links.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Flag className="w-4 h-4 text-rose-400" />
            Submit a Report
          </h2>

        {success && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Job Title *</label>
            <input
              required
              value={form.jobTitle}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              placeholder="e.g., Remote Data Entry Clerk"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Company Name *</label>
              <input
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="e.g., QuickCash Global"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Contact Email *</label>
              <input
                type="email"
                required
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                placeholder="e.g., hr@gmail.com"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Application URL *</label>
            <input
              required
              value={form.applicationUrl}
              onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })}
              placeholder="e.g., http://bit.ly/apply-now"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Reason for Reporting *</label>
            <input
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g., Asked for $50 training deposit via gift card"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Additional Details *</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the suspicious behavior or evidence (min 10 chars)..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm"
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <h2 className="text-lg font-semibold text-white">My Submitted Reports</h2>
        {reports.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">You have not submitted any reports yet.</p>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r._id} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-white">{r.jobTitle}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${statusColors[r.status] || ''}`}>
                      {r.status.replace('_', ' ')}
                    </span>
                    <button
                      onClick={() => handleDeleteReport(r._id)}
                      className="p-1 rounded bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                      title="Delete Report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-300">{r.reason}</p>
                {r.adminNotes && (
                  <p className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 rounded mt-1">
                    Admin Note: {r.adminNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
