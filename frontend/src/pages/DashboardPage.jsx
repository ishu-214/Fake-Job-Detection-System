import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanSearch,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Activity,
  ArrowRight,
  Percent,
  Flag,
  Tag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/jobs/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400">
        Loading your security dashboard...
      </div>
    );
  }

  const stats = data?.stats || {
    totalAnalyses: 0,
    realCount: 0,
    fakeCount: 0,
    highRiskCount: 0,
    mediumRiskCount: 0,
    lowRiskCount: 0,
    avgFakeProbability: 0,
    totalRiskFlags: 0,
    topRiskCategory: 'None Detected',
  };
  const recent = data?.recentAnalyses || [];

  const pieData = [
    { name: 'Real Jobs', value: stats.realCount, color: '#10b981' },
    { name: 'Fake Jobs', value: stats.fakeCount, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const riskBarData = [
    { level: 'LOW', count: stats.lowRiskCount || 0, color: '#10b981' },
    { level: 'MEDIUM', count: stats.mediumRiskCount || 0, color: '#f59e0b' },
    { level: 'HIGH', count: stats.highRiskCount || 0, color: '#ef4444' },
  ];

  const primaryCards = [
    {
      label: 'Total Job Scans',
      value: stats.totalAnalyses,
      icon: Activity,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    },
    {
      label: 'Predicted Real',
      value: stats.realCount,
      icon: ShieldCheck,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'Predicted Fake',
      value: stats.fakeCount,
      icon: ShieldAlert,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    },
    {
      label: 'High Risk Alerts',
      value: stats.highRiskCount,
      icon: AlertTriangle,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
  ];

  const secondaryCards = [
    {
      label: 'Avg Fake Probability',
      value: `${stats.avgFakeProbability ?? 0}%`,
      icon: Percent,
      sub: 'Across all scanned postings',
    },
    {
      label: 'Total Risk Flags Detected',
      value: stats.totalRiskFlags ?? 0,
      icon: Flag,
      sub: 'Rule-based warning triggers',
    },
    {
      label: 'Top Risk Category',
      value: stats.topRiskCategory || 'None Detected',
      icon: Tag,
      sub: 'Most frequent fraud signal',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name}</h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor your job verification scans, fraud risk trends, and top warning categories.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
        >
          <ScanSearch className="w-4 h-4" />
          New Job Analysis
        </Link>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {primaryCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{c.label}</span>
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${c.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-white">{c.value}</p>
            </div>
          );
        })}
      </div>

      {/* Extended Risk Intelligence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {secondaryCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-400">{c.label}</p>
                <p className="text-lg font-bold text-white truncate">{c.value}</p>
                <p className="text-[11px] text-slate-500">{c.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col">
          <h2 className="text-base font-semibold text-white mb-4">Prediction Breakdown (Real vs Fake)</h2>
          {pieData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 py-16">
              Run an analysis to view distribution chart
            </div>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={4}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col">
          <h2 className="text-base font-semibold text-white mb-4">Risk Level Distribution</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskBarData}>
                <XAxis dataKey="level" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                />
                <Bar dataKey="count" name="Job Scans" radius={[6, 6, 0, 0]} barSize={44}>
                  {riskBarData.map((entry) => (
                    <Cell key={entry.level} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Analyses */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Recent Job Analyses</h2>
          <Link to="/history" className="text-xs text-emerald-400 hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl">
            <p className="text-sm text-slate-400 mb-3">No job postings analyzed yet.</p>
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold hover:bg-emerald-600/30"
            >
              Scan Your First Job Posting
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {recent.map((item) => (
              <Link
                key={item._id}
                to={`/analysis/${item._id}`}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-800/30 px-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100 truncate">{item.title}</p>
                  <p className="text-xs text-slate-400 truncate">
                    {item.companyName || 'Company not specified'} • {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      item.prediction === 'FAKE'
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {item.prediction} ({item.confidence}%)
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
