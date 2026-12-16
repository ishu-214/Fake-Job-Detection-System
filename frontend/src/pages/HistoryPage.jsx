import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, Eye, Filter } from 'lucide-react';
import api from '../api/client';

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [search, setSearch] = useState('');
  const [prediction, setPrediction] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const fetchHistory = async (overrides = {}) => {
    setLoading(true);
    try {
      const res = await api.get('/jobs/history', {
        params: {
          search: overrides.search !== undefined ? overrides.search : search,
          prediction: overrides.prediction !== undefined ? overrides.prediction : prediction,
          riskLevel: overrides.riskLevel !== undefined ? overrides.riskLevel : riskLevel,
        },
      });
      setAnalyses(res.data.analyses || []);
    } catch {
      setAnalyses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [prediction, riskLevel]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleResetFilters = () => {
    setSearch('');
    setPrediction('');
    setRiskLevel('');
    fetchHistory({ search: '', prediction: '', riskLevel: '' });
  };

  const handleDelete = async (id) => {
    setActionError('');
    try {
      await api.delete(`/jobs/${id}`);
      setAnalyses((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete analysis record.');
    }
  };

  const handleClearAll = async () => {
    setActionError('');
    try {
      await api.delete('/jobs/history');
      setAnalyses([]);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to clear history. Ensure backend is restarted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Analysis History</h1>
          <p className="text-sm text-slate-400 mt-1">
            Search, filter, inspect, or delete your previous job fraud evaluations.
          </p>
        </div>
        {analyses.length > 0 && (
          <button
            onClick={handleClearAll}
            className="px-3.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All History
          </button>
        )}
      </div>

      {/* Search & Filters */}
      {actionError && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          {actionError}
        </div>
      )}
      <form
        onSubmit={handleSearchSubmit}
        className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col lg:flex-row gap-3"
      >
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              if (val === '') {
                fetchHistory({ search: '' });
              }
            }}
            placeholder="Search by job title, company, or location..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 hidden sm:block" />
          <select
            value={prediction}
            onChange={(e) => setPrediction(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
          >
            <option value="">All Predictions</option>
            <option value="REAL">REAL</option>
            <option value="FAKE">FAKE</option>
          </select>
          <select
            value={riskLevel}
            onChange={(e) => setRiskLevel(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
          >
            <option value="">All Risk Levels</option>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
          </select>
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
          >
            Search
          </button>
          {(search || prediction || riskLevel) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="w-full sm:w-auto px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold"
            >
              Reset
            </button>
          )}
        </div>
      </form>

      {/* Results Table (Desktop) & Cards (Mobile) */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading history...</div>
        ) : analyses.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            No matching job analyses found.{' '}
            <Link to="/analyze" className="text-emerald-400 hover:underline">
              Analyze a job posting
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-800/80">
              {analyses.map((item) => (
                <div key={item._id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-white text-sm truncate">{item.title}</p>
                      <p className="text-xs text-slate-400 truncate">{item.companyName || 'Not specified'}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        item.prediction === 'FAKE'
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {item.prediction} ({item.fakeProbability}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Risk: <strong className="text-slate-200">{item.riskLevel}</strong> •{' '}
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link to={`/analysis/${item._id}`} className="p-1.5 rounded bg-slate-800 text-slate-200">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Job Title & Company</th>
                  <th className="px-5 py-3.5">Prediction</th>
                  <th className="px-5 py-3.5">Fake Prob</th>
                  <th className="px-5 py-3.5">Risk Level</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {analyses.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-slate-400">{item.companyName || 'Not specified'}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          item.prediction === 'FAKE'
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {item.prediction}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-300">{item.fakeProbability}%</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          item.riskLevel === 'HIGH'
                            ? 'text-rose-400 bg-rose-500/10'
                            : item.riskLevel === 'MEDIUM'
                            ? 'text-amber-400 bg-amber-500/10'
                            : 'text-emerald-400 bg-emerald-500/10'
                        }`}
                      >
                        {item.riskLevel}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/analysis/${item._id}`}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                          title="View Report"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
