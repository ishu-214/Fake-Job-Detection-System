import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Info,
  Download,
  Printer,
  Flag,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import api from '../api/client';

export default function AnalysisResultPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reporting, setReporting] = useState(false);
  const [reportedOk, setReportedOk] = useState(false);

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then((res) => setAnalysis(res.data.analysis))
      .catch(() => navigate('/history'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDownloadTextReport = () => {
    if (!analysis) return;
    const lines = [
      '============================================================',
      '           JOBSHIELD AI — JOB FRAUD ANALYSIS REPORT          ',
      '============================================================',
      `Analysis ID   : ${analysis._id}`,
      `Analysis Date : ${new Date(analysis.createdAt).toLocaleString()}`,
      `Model Used    : ${analysis.modelUsed}`,
      '',
      '--- JOB POSTING DETAILS ---',
      `Job Title     : ${analysis.title}`,
      `Company       : ${analysis.companyName || 'Not provided'}`,
      `Recruiter     : ${analysis.recruiterName || 'Not provided'}`,
      `Salary Range  : ${analysis.salaryRange || 'Not provided'}`,
      `Location      : ${analysis.location || 'Not provided'}`,
      `Contact Email : ${analysis.contactEmail || 'Not provided'}`,
      `App URL       : ${analysis.applicationUrl || 'Not provided'}`,
      '',
      '--- AI PREDICTION & RISK SCORE ---',
      `ML Prediction      : ${analysis.prediction}`,
      `Fake Probability   : ${analysis.fakeProbability}%`,
      `Real Probability   : ${analysis.realProbability}%`,
      `Overall Risk Level : ${analysis.riskLevel}`,
      `Rule Risk Score    : ${analysis.ruleRiskScore}/100`,
      '',
      `Summary: ${analysis.analysisSummary}`,
      '',
      '--- DETECTED RISK INDICATORS ---',
      ...(analysis.riskIndicators || []).map(
        (ind, idx) => `${idx + 1}. [${ind.severity}] ${ind.title} (${ind.category})\n   ${ind.explanation}`
      ),
      '',
      '--- SAFETY RECOMMENDATIONS ---',
      ...(analysis.safetyRecommendations || []).map((r, idx) => `${idx + 1}. ${r}`),
      '',
      '--- MODEL LIMITATIONS ---',
      ...(analysis.modelLimitations || []).map((l, idx) => `${idx + 1}. ${l}`),
      '============================================================',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JobShield_Report_${analysis._id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleQuickReport = async () => {
    if (!analysis || reporting || reportedOk) return;
    setReporting(true);
    try {
      await api.post('/reports', {
        jobAnalysisId: analysis._id,
        jobTitle: analysis.title,
        companyName: analysis.companyName,
        applicationUrl: analysis.applicationUrl,
        contactEmail: analysis.contactEmail,
        reason: `Flagged from AI analysis (${analysis.prediction}, ${analysis.fakeProbability}% fake probability)`,
        description: analysis.analysisSummary,
      });
      setReportedOk(true);
    } catch {
      // handled gracefully
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return <div className="py-24 text-center text-slate-400">Loading analysis report...</div>;
  }
  if (!analysis) return null;

  const isFake = analysis.prediction === 'FAKE';
  const probChartData = [
    { name: 'Real Probability', value: analysis.realProbability, color: '#10b981' },
    { name: 'Fake Probability', value: analysis.fakeProbability, color: '#ef4444' },
    { name: 'Rule Risk Score', value: analysis.ruleRiskScore, color: '#f59e0b' },
  ];

  const severityBadge = {
    HIGH: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    MEDIUM: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    LOW: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    INFO: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
  };

  return (
    <div className="space-y-6">
      {/* Print-only executive header */}
      <div className="hidden print-only border-b-2 border-slate-800 pb-3 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">JobShield AI — Job Fraud Analysis Report</h1>
            <p className="text-xs text-slate-600">AI-Based Recruitment Security &amp; Risk Assessment</p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p>Report ID: {analysis._id}</p>
            <p>Generated: {new Date(analysis.createdAt).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link to="/history" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to History
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleQuickReport}
            disabled={reporting || reportedOk}
            className="px-3.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-1.5"
          >
            {reportedOk ? <CheckCircle2 className="w-4 h-4" /> : <Flag className="w-4 h-4" />}
            {reportedOk ? 'Reported to Admin' : reporting ? 'Reporting...' : 'Report Suspicious Job'}
          </button>
          <button
            onClick={handleDownloadTextReport}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Download TXT Report
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Verdict Banner */}
      <div
        className={`p-6 rounded-2xl border print-card ${
          isFake
            ? 'bg-rose-950/30 border-rose-500/40'
            : 'bg-emerald-950/30 border-emerald-500/40'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                isFake ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              {isFake ? <ShieldAlert className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    isFake ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-950'
                  }`}
                >
                  AI Prediction: {analysis.prediction}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                    analysis.riskLevel === 'HIGH'
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                      : analysis.riskLevel === 'MEDIUM'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  Overall Risk: {analysis.riskLevel}
                </span>
              </div>
              <h1 className="text-xl font-bold text-white print-text-dark mt-2">{analysis.title}</h1>
              <p className="text-sm text-slate-300 print-text-muted mt-1">{analysis.analysisSummary}</p>
            </div>
          </div>

          <div className="text-left md:text-right shrink-0">
            <p className="text-xs text-slate-400 print-text-muted">ML Confidence</p>
            <p className="text-3xl font-extrabold text-white print-text-dark">{analysis.confidence}%</p>
            <p className="text-[11px] text-slate-400 print-text-muted mt-0.5">Model: {analysis.modelUsed}</p>
          </div>
        </div>
      </div>

      {/* Probability Chart & Job Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 print-card">
          <h2 className="text-base font-semibold text-white print-text-dark mb-4">Probability &amp; Risk Score Breakdown</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={probChartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <YAxis type="category" dataKey="name" width={120} stroke="#cbd5e1" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
                  {probChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 print-card">
          <h2 className="text-base font-semibold text-white print-text-dark mb-2">Submitted Job Metadata</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Company</p>
              <p className="text-slate-200 print-text-dark font-medium">{analysis.companyName || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Recruiter</p>
              <p className="text-slate-200 print-text-dark font-medium">{analysis.recruiterName || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Salary Range</p>
              <p className="text-slate-200 print-text-dark font-medium">{analysis.salaryRange || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Location</p>
              <p className="text-slate-200 print-text-dark font-medium">{analysis.location || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Contact Email</p>
              <p className="text-slate-200 print-text-dark font-mono text-xs break-all">{analysis.contactEmail || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Application URL</p>
              <p className="text-slate-200 print-text-dark font-mono text-xs break-all">{analysis.applicationUrl || 'Not provided'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Rule-Based Risk Indicators (Distinct from ML Prediction) */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 print-card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white print-text-dark flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Rule-Based Risk Indicators
            </h2>
            <p className="text-xs text-slate-400 print-text-muted mt-0.5">
              Heuristic checks on payment requests, PII, contact domains, and links (separate from ML text classification).
            </p>
          </div>
          <span className="text-xs font-mono text-amber-300 print-text-dark bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/25">
            Rule Score: {analysis.ruleRiskScore}/100
          </span>
        </div>

        <div className="space-y-3">
          {(analysis.riskIndicators || []).map((ind, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-3 print-card">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border shrink-0 mt-0.5 ${severityBadge[ind.severity] || severityBadge.INFO}`}>
                {ind.severity}
              </span>
              <div>
                <p className="text-sm font-semibold text-white print-text-dark">
                  {ind.title} <span className="text-xs font-normal text-slate-400 print-text-muted">({ind.category})</span>
                </p>
                <p className="text-xs text-slate-300 print-text-muted mt-1 leading-relaxed">{ind.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ML Token Explainability + Recommendations & Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 print-card">
          <h2 className="text-base font-semibold text-white print-text-dark">ML Feature Attribution (Top TF-IDF Signals)</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-rose-400 mb-2">Fraud-Indicating Terms</p>
              <div className="space-y-1.5">
                {(analysis.mlExplainability?.fake_signals || []).length === 0 ? (
                  <p className="text-xs text-slate-500">None detected</p>
                ) : (
                  analysis.mlExplainability.fake_signals.map((s) => (
                    <div key={s.token} className="flex justify-between text-xs bg-rose-500/10 px-2.5 py-1 rounded">
                      <span className="font-mono text-rose-300">{s.token}</span>
                      <span className="text-rose-400">+{s.contribution}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-400 mb-2">Legitimacy-Indicating Terms</p>
              <div className="space-y-1.5">
                {(analysis.mlExplainability?.real_signals || []).length === 0 ? (
                  <p className="text-xs text-slate-500">None detected</p>
                ) : (
                  analysis.mlExplainability.real_signals.map((s) => (
                    <div key={s.token} className="flex justify-between text-xs bg-emerald-500/10 px-2.5 py-1 rounded">
                      <span className="font-mono text-emerald-300">{s.token}</span>
                      <span className="text-emerald-400">{s.contribution}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 print-card">
          <div>
            <h2 className="text-base font-semibold text-white print-text-dark mb-2">Safety Recommendations</h2>
            <ul className="space-y-1.5 text-xs text-slate-300 print-text-muted list-disc pl-4">
              {(analysis.safetyRecommendations || []).map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-slate-300 print-text-dark flex items-center gap-1.5 mb-1.5">
              <Info className="w-3.5 h-3.5 text-sky-400" /> Model Limitations
            </h3>
            <ul className="space-y-1 text-[11px] text-slate-400 print-text-muted list-disc pl-4">
              {(analysis.modelLimitations || []).map((lim, i) => (
                <li key={i}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
