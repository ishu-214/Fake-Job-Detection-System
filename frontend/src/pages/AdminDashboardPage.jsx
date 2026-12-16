import { useEffect, useState } from 'react';
import { Users, Activity, ShieldAlert, Flag, CheckCircle2, XCircle, ClipboardList, Trash2 } from 'lucide-react';
import api from '../api/client';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [activities, setActivities] = useState([]);
  const [tab, setTab] = useState('reports');
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, uRes, rRes, aRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/reports'),
        api.get('/admin/activities'),
      ]);
      setStats(sRes.data.stats);
      setUsers(uRes.data.users || []);
      setReports(rRes.data.reports || []);
      setActivities(aRes.data.activities || []);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  };

  const refreshStatsAndAudit = async () => {
    try {
      const [sRes, aRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/activities'),
      ]);
      setStats(sRes.data.stats);
      setActivities(aRes.data.activities || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleUser = async (userId) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/toggle-status`);
      setUsers((prev) => prev.map((u) => (u._id === userId ? res.data.user : u)));
      await refreshStatsAndAudit();
    } catch {
      // ignore
    }
  };

  const handleUpdateReport = async (reportId, status) => {
    try {
      const res = await api.patch(`/admin/reports/${reportId}`, {
        status,
        adminNotes: `Marked as ${status.replace('_', ' ')} by administrator.`,
      });
      setReports((prev) => prev.map((r) => (r._id === reportId ? { ...r, ...res.data.report } : r)));
      await refreshStatsAndAudit();
    } catch {
      // ignore
    }
  };

  const handleDeleteReport = async (reportId) => {
    setActionError('');
    try {
      await api.delete(`/admin/reports/${reportId}`);
      setReports((prev) => prev.filter((r) => r._id !== reportId));
      await refreshStatsAndAudit();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete report. Ensure backend is restarted.');
    }
  };

  const handleClearAudit = async () => {
    setActionError('');
    try {
      await api.delete('/admin/activities');
      setActivities([]);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to clear audit log. Ensure backend is restarted.');
    }
  };

  if (loading) {
    return <div className="py-24 text-center text-slate-400">Loading Admin Console...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Administrator Console</h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor system-wide predictions, user accounts, suspicious job reports, and ML service health.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
          <span
            className={`w-2 h-2 rounded-full ${
              stats?.mlServiceStatus === 'ok' ? 'bg-emerald-400' : 'bg-rose-400'
            }`}
          />
          ML Service: {stats?.mlServiceStatus || 'unknown'} ({stats?.bestModel || 'N/A'})
        </span>
      </div>

      {/* Admin KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Registered / Active Users</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-white">
            {stats?.totalUsers ?? 0}{' '}
            <span className="text-sm font-normal text-emerald-400">({stats?.activeUsers ?? 0} active)</span>
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Unique Jobs Analyzed</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats?.totalAnalyses ?? 0}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats?.totalScans ?? stats?.totalAnalyses ?? 0} total scan runs
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Real vs Fake Jobs</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold text-emerald-400">{stats?.realPredictions ?? 0} Real</span>
            <span className="text-slate-600">/</span>
            <span className="text-2xl font-bold text-rose-400">{stats?.fakePredictions ?? 0} Fake</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Total classification breakdown</p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Pending / Verified Fake Reports</span>
            <Flag className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white">
            <span className="text-amber-400">
              {stats?.pendingReports ?? reports.filter((r) => ['pending', 'under_review'].includes(r.status)).length}
            </span>{' '}
            <span className="text-sm font-normal text-slate-400">/</span>{' '}
            <span className="text-rose-400">
              {stats?.verifiedFakeReports ?? reports.filter((r) => r.status === 'verified_fake').length} verified
            </span>
          </p>
        </div>
      </div>

      {/* Tabs */}
      {actionError && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          {actionError}
        </div>
      )}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setTab('reports')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold ${
            tab === 'reports' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Suspicious Job Reports ({reports.length})
        </button>
        <button
          onClick={() => setTab('users')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold ${
            tab === 'users' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Manage Users ({users.length})
        </button>
        <button
          onClick={() => setTab('audit')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 ${
            tab === 'audit' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          Audit Log ({activities.length})
        </button>
      </div>

      {tab === 'reports' && (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="md:hidden divide-y divide-slate-800/80">
            {reports.map((r) => (
              <div key={r._id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm">{r.jobTitle}</p>
                    <p className="text-xs text-slate-400">{r.companyName || 'Unknown company'}</p>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-200 uppercase">
                    {r.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{r.reason}</p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => handleUpdateReport(r._id, 'verified_fake')}
                    className="px-2.5 py-1 rounded bg-rose-500/15 text-rose-400 text-xs font-semibold"
                  >
                    Verify Fake
                  </button>
                  <button
                    onClick={() => handleUpdateReport(r._id, 'dismissed')}
                    className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs font-semibold"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={() => handleDeleteReport(r._id)}
                    className="p-1.5 rounded bg-slate-800 text-slate-400 hover:text-rose-400 ml-auto"
                    title="Delete Report"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Reported Job</th>
                <th className="px-5 py-3.5">Reason</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Review Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {reports.map((r) => (
                <tr key={r._id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{r.jobTitle}</p>
                    <p className="text-xs text-slate-400">{r.companyName || 'Unknown company'}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-300 max-w-xs">{r.reason}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-200 uppercase">
                      {r.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleUpdateReport(r._id, 'verified_fake')}
                      className="px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs font-semibold"
                    >
                      Verify Fake
                    </button>
                    <button
                      onClick={() => handleUpdateReport(r._id, 'dismissed')}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={() => handleDeleteReport(r._id)}
                      className="p-1.5 rounded bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 inline-flex items-center align-middle"
                      title="Delete Report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="md:hidden divide-y divide-slate-800/80">
            {users.map((u) => (
              <div key={u._id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-white text-sm truncate">{u.name}</p>
                  <p className="font-mono text-xs text-slate-400 truncate">{u.email}</p>
                  <p className="text-[11px] text-sky-400 uppercase mt-0.5">
                    {u.role} • {u.isActive ? 'Active' : 'Disabled'}
                  </p>
                </div>
                {u.role !== 'admin' && (
                  <button
                    onClick={() => handleToggleUser(u._id)}
                    className="px-3 py-1 rounded bg-slate-800 text-xs font-semibold text-slate-200 shrink-0"
                  >
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-3.5 font-medium text-white">{u.name}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-300">{u.email}</td>
                  <td className="px-5 py-3.5 uppercase text-xs font-semibold text-sky-400">{u.role}</td>
                  <td className="px-5 py-3.5">
                    {u.isActive ? (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-rose-400">
                        <XCircle className="w-3.5 h-3.5" /> Disabled
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleUser(u._id)}
                        className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="space-y-3">
          {activities.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={handleClearAudit}
                className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Audit Log
              </button>
            </div>
          )}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Target</th>
                <th className="px-5 py-3.5">Details</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {activities.map((act) => (
                <tr key={act._id}>
                  <td className="px-5 py-3.5 font-mono text-xs text-emerald-400">{act.action}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-300">{act.targetType}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-200">{act.details}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">
                    {new Date(act.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
