import { useEffect, useState } from 'react';
import { Cpu, Award, Database, HelpCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import api from '../api/client';

export default function ModelMetricsPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/jobs/ml-metrics')
      .then((res) => setMetrics(res.data.metrics))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-24 text-center text-slate-400">Loading ML evaluation metrics...</div>;
  }
  if (!metrics) {
    return <div className="py-24 text-center text-rose-400">Could not load ML metrics from Python service.</div>;
  }

  const comparison = metrics.model_comparison || [];
  const dataset = metrics.dataset || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">ML Model Evaluation & Comparison</h1>
        <p className="text-sm text-slate-400 mt-1">
          Benchmark results on the Employment Scam Aegean Dataset (EMSCAD) using TF-IDF vectorization.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-1">
            <Award className="w-4 h-4" /> Selected Production Model
          </div>
          <p className="text-xl font-bold text-white">{metrics.best_model}</p>
          <p className="text-xs text-slate-400 mt-1">
            F1 (Fake): {metrics.best_metrics?.f1_fake}% • ROC-AUC: {metrics.best_metrics?.roc_auc}%
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold mb-1">
            <Database className="w-4 h-4" /> Dataset (EMSCAD)
          </div>
          <p className="text-xl font-bold text-white">{dataset.cleaned_rows?.toLocaleString()} Cleaned Rows</p>
          <p className="text-xs text-slate-400 mt-1">
            {dataset.real_count?.toLocaleString()} Real • {dataset.fake_count?.toLocaleString()} Fake ({dataset.fake_percentage}%)
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-1">
            <Cpu className="w-4 h-4" /> Feature Extraction
          </div>
          <p className="text-xl font-bold text-white">{metrics.split?.tfidf_features?.toLocaleString()} TF-IDF Features</p>
          <p className="text-xs text-slate-400 mt-1">
            80/20 Stratified Split (Fit on train only)
          </p>
        </div>
      </div>

      {/* Comparison Bar Chart */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-white">Algorithm Performance Comparison (%)</h2>
          <p className="text-xs text-slate-400 mt-1">
            Compares all 4 classifiers on 3,520 unseen EMSCAD test job postings. Hover over any model group to inspect exact scores.
          </p>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison}>
              <XAxis dataKey="model" stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
              <Tooltip
                cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px' }}
              />
              <Legend />
              <Bar dataKey="accuracy" name="Accuracy" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="precision_fake" name="Precision (Fake)" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="recall_fake" name="Recall (Fake)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="f1_fake" name="F1-Score (Fake)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="roc_auc" name="ROC-AUC" fill="#ec4899" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-5 py-3.5">Algorithm</th>
              <th className="px-5 py-3.5">Accuracy</th>
              <th className="px-5 py-3.5">Precision (Fake)</th>
              <th className="px-5 py-3.5">Recall (Fake)</th>
              <th className="px-5 py-3.5">F1-Score (Fake)</th>
              <th className="px-5 py-3.5">ROC-AUC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {comparison.map((m) => (
              <tr key={m.model} className={m.model === metrics.best_model ? 'bg-emerald-500/5' : ''}>
                <td className="px-5 py-3.5 font-semibold text-white">
                  {m.model}{' '}
                  {m.model === metrics.best_model && (
                    <span className="ml-2 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">
                      BEST
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs">{m.accuracy}%</td>
                <td className="px-5 py-3.5 font-mono text-xs">{m.precision_fake}%</td>
                <td className="px-5 py-3.5 font-mono text-xs">{m.recall_fake}%</td>
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-emerald-400">{m.f1_fake}%</td>
                <td className="px-5 py-3.5 font-mono text-xs">{m.roc_auc}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Plain-English Metric Guide */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-white font-semibold text-base">
          <HelpCircle className="w-5 h-5 text-emerald-400" />
          <h2>What Do These Evaluation Metrics Mean?</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <p className="font-semibold text-sky-400 mb-1">Accuracy (%)</p>
            <p className="leading-relaxed">
              Overall percentage of real and fake jobs classified correctly. Because 95.14% of EMSCAD jobs are real, accuracy alone is not enough.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <p className="font-semibold text-emerald-400 mb-1">Precision (Fake)</p>
            <p className="leading-relaxed">
              When the AI flags a job as FAKE, how often is it truly fraudulent? SVM achieves 96.55% precision, minimizing false alarms on real jobs.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <p className="font-semibold text-amber-400 mb-1">Recall (Fake)</p>
            <p className="leading-relaxed">
              Out of all actual fake jobs in the test set, what percentage did the model catch? Higher recall means fewer scams slip through.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <p className="font-semibold text-violet-400 mb-1">F1-Score (Fake)</p>
            <p className="leading-relaxed">
              The balanced harmonic mean of Precision and Recall on fake jobs. Support Vector Machine leads with 88.61%, so it is selected for live predictions.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 md:col-span-2">
            <p className="font-semibold text-pink-400 mb-1">ROC-AUC (Area Under Curve)</p>
            <p className="leading-relaxed">
              Measures how cleanly the model separates fake postings from real ones across all probability thresholds (100% = perfect separation; SVM achieves 99.50%).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
