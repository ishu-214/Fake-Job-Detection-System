import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { Layers, Play, RotateCcw, Eye, CheckCircle2, Upload, Download, AlertCircle } from 'lucide-react';
import api from '../api/client';

const DEFAULT_BATCH = [
  {
    title: 'Senior Full-Stack Software Engineer',
    companyName: 'CloudScale Technologies Chennai',
    recruiterName: 'Karthik Subramanian',
    salaryRange: '₹12,00,000 - ₹18,00,000 / year',
    location: 'Chennai, Tamil Nadu',
    applicationUrl: 'https://careers.cloudscale.in/jobs/senior-fullstack',
    contactEmail: 'careers@cloudscale.in',
    description:
      'Design and maintain scalable React and Node.js microservices, conduct code reviews, and mentor junior engineers.',
    requirements: '4+ years with React, Node.js, Express, and MongoDB.',
    benefits: 'Health insurance, PF & gratuity, and hybrid work.',
  },
  {
    title: 'Work From Home Data Entry Clerk - Earn ₹35,000 Weekly',
    companyName: 'QuickCash Tamil Nadu',
    recruiterName: 'Alex Morgan',
    salaryRange: '₹35,000 / week',
    location: 'Chennai, Tamil Nadu (Remote)',
    applicationUrl: 'http://bit.ly/fast-income-tn',
    contactEmail: 'fast.hiring.tn@gmail.com',
    description:
      'Immediate start without interview! No experience needed. Send bank account details and pay a ₹1,500 registration fee for your training kit.',
    requirements: 'No experience needed, smartphone and bank account required.',
    benefits: 'Guaranteed weekly payouts via wire transfer.',
  },
  {
    title: 'Machine Learning Data Scientist',
    companyName: 'QuantEdge Analytics India',
    recruiterName: 'Divya Krishnan',
    salaryRange: '₹10,00,000 - ₹16,00,000 / year',
    location: 'Coimbatore, Tamil Nadu',
    applicationUrl: 'https://quantedge.in/careers/ml-scientist',
    contactEmail: 'talent@quantedge.in',
    description:
      'Build NLP classification pipelines and deploy ML scoring APIs using Python, Scikit-learn, and PyTorch.',
    requirements: '3+ years building NLP/ML models in Python and SQL.',
    benefits: 'Family medical insurance and flexible hybrid work.',
  },
  {
    title: 'Crypto Payroll & Transfer Clerk',
    companyName: 'Velox Digital Assets',
    recruiterName: 'Mark Sterling',
    salaryRange: '₹50,000 / week',
    location: 'Hosur, Tamil Nadu (Remote)',
    applicationUrl: 'http://shorturl.at/velox-hire',
    contactEmail: 'velox.recruit@protonmail.com',
    description:
      'Immediate start without interview! Process client cryptocurrency wallet deposits and wire transfers from your personal bank account. Submit driver license front and back.',
    requirements: 'Personal checking account and Telegram handle.',
    benefits: '10% commission per transfer plus guaranteed weekly base.',
  },
  {
    title: 'Cybersecurity SOC Analyst',
    companyName: 'FortressNet Security India',
    recruiterName: 'Vignesh Natarajan',
    salaryRange: '₹7,50,000 - ₹11,00,000 / year',
    location: 'Trichy, Tamil Nadu',
    applicationUrl: 'https://fortressnet.in/careers/soc-analyst',
    contactEmail: 'recruiting@fortressnet.in',
    description:
      'Monitor enterprise SIEM alerts, investigate phishing campaigns, and coordinate incident response playbooks.',
    requirements: '2+ years in Security Operations, CompTIA Security+, Splunk.',
    benefits: 'Full health coverage and certification sponsorship.',
  },
  {
    title: 'Online Form Filling Specialist (Part Time)',
    companyName: 'Global Typing Hub',
    recruiterName: 'Ravi Kumar',
    salaryRange: '₹45,000 / week',
    location: 'Salem, Tamil Nadu (Work From Home)',
    applicationUrl: 'http://global-typing-jobs.xyz/register',
    contactEmail: 'globaltypinghub@gmail.com',
    description:
      'Earn ₹45,000 weekly from home with zero skills! Pay a ₹1,500 security deposit and share your Aadhaar and bank account number.',
    requirements: 'No qualifications needed.',
    benefits: 'Guaranteed payout every Friday.',
  },
];

export default function BatchAnalyzePage() {
  const fileInputRef = useRef(null);
  const [batch, setBatch] = useState(DEFAULT_BATCH);
  const [results, setResults] = useState(() => {
    const saved = sessionStorage.getItem('jobshield_batch_results');
    return saved ? JSON.parse(saved) : [];
  });
  const [running, setRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setStatusMsg('');
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

      const normalized = rows
        .map((r) => ({
          title: String(r.title || r.Title || r['Job Title'] || '').trim(),
          companyName: String(r.companyName || r.company || r['Company Name'] || 'Not specified').trim(),
          recruiterName: String(r.recruiterName || r.recruiter || r['Recruiter Name'] || 'HR Team').trim(),
          salaryRange: String(r.salaryRange || r.salary || r['Salary Range'] || 'Not disclosed').trim(),
          location: String(r.location || r.Location || 'Tamil Nadu').trim(),
          contactEmail: String(r.contactEmail || r.email || r['Contact Email'] || 'hr@example.com').trim(),
          applicationUrl: String(r.applicationUrl || r.url || r['Application URL'] || 'https://example.com/apply').trim(),
          description: String(r.description || r.Description || r['Job Description'] || '').trim(),
          requirements: String(r.requirements || r.Requirements || 'Standard role qualifications').trim(),
          benefits: String(r.benefits || r.Benefits || 'Standard company benefits').trim(),
        }))
        .filter((item) => item.title.length >= 2 && item.description.length >= 20);

      if (normalized.length === 0) {
        setErrorMsg(
          'No valid job rows found. Ensure your Excel/CSV has at least "title" and "description" (20+ chars) columns.'
        );
        return;
      }

      setBatch(normalized);
      setResults([]);
      sessionStorage.removeItem('jobshield_batch_results');
      setStatusMsg(`Loaded ${normalized.length} job posting(s) from "${file.name}". Click Run Batch Analysis.`);
    } catch {
      setErrorMsg('Could not parse the uploaded file. Please upload a valid .xlsx, .xls, or .csv file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadTemplate = () => {
    const headers = [
      'title',
      'companyName',
      'recruiterName',
      'salaryRange',
      'location',
      'contactEmail',
      'applicationUrl',
      'description',
      'requirements',
      'benefits',
    ];
    const ws = XLSX.utils.aoa_to_sheet([headers]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Jobs');
    XLSX.writeFile(wb, 'JobShield_Batch_Template.xlsx');
  };

  const handleRunBatch = async () => {
    setRunning(true);
    setErrorMsg('');
    setStatusMsg('');
    setResults([]);
    sessionStorage.removeItem('jobshield_batch_results');
    const out = [];
    for (const item of batch) {
      try {
        const res = await api.post('/jobs/analyze', item);
        out.push(res.data.analysis);
        setResults([...out]);
        sessionStorage.setItem('jobshield_batch_results', JSON.stringify(out));
      } catch {
        out.push(null);
        setResults([...out]);
      }
    }
    setRunning(false);
    const okCount = out.filter(Boolean).length;
    setStatusMsg(`Completed batch analysis of ${okCount} of ${batch.length} job postings.`);
  };

  const handleResetBatch = () => {
    setBatch(DEFAULT_BATCH);
    setResults([]);
    setErrorMsg('');
    sessionStorage.removeItem('jobshield_batch_results');
    setStatusMsg('Reset to default 6-job batch with pending status.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-emerald-400 shrink-0" />
            Batch Job Analyzer
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload an Excel/CSV file or run the built-in Tamil Nadu batch through the live AI engine.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleExcelUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="whitespace-nowrap px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            Sample Excel
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={running}
            className="whitespace-nowrap px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Excel / CSV
          </button>
          <button
            type="button"
            onClick={handleResetBatch}
            disabled={running}
            className="whitespace-nowrap px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleRunBatch}
            disabled={running}
            className="whitespace-nowrap px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            {running ? `Analyzing (${results.length}/${batch.length})...` : `Run Batch (${batch.length})`}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Batch Queue & Live Results */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-800/80">
          {batch.map((job, idx) => {
            const res = results[idx];
            return (
              <div key={`${job.title}-${idx}`} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm">
                      {idx + 1}. {job.title}
                    </p>
                    <p className="text-xs text-slate-400">{job.companyName}</p>
                  </div>
                  {res ? (
                    <span
                      className={`shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        res.prediction === 'FAKE'
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {res.prediction} ({res.fakeProbability}%)
                    </span>
                  ) : (
                    <span className="shrink-0 text-[11px] text-slate-500">Pending</span>
                  )}
                </div>
                <div className="text-xs text-slate-300">
                  {job.location} • <span className="text-slate-400">{job.salaryRange}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-[11px] text-slate-400 truncate">{job.contactEmail}</span>
                  {res && (
                    <Link
                      to={`/analysis/${res._id}`}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs inline-flex items-center gap-1 shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Job Title &amp; Company</th>
              <th className="px-5 py-3">Location &amp; Salary</th>
              <th className="px-5 py-3">Contact Email</th>
              <th className="px-5 py-3">AI Verdict</th>
              <th className="px-5 py-3 text-right">Report</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {batch.map((job, idx) => {
              const res = results[idx];
              return (
                <tr key={`${job.title}-${idx}`}>
                  <td className="px-5 py-3 text-xs text-slate-400">{idx + 1}</td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-white">{job.title}</p>
                    <p className="text-xs text-slate-400">{job.companyName}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-xs text-slate-200">{job.location}</p>
                    <p className="text-[11px] text-slate-400">{job.salaryRange}</p>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-400">{job.contactEmail}</td>
                  <td className="px-5 py-3">
                    {res ? (
                      <span
                        className={`inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold ${
                          res.prediction === 'FAKE'
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {res.prediction} ({res.fakeProbability}%)
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">Pending</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {res && (
                      <Link
                        to={`/analysis/${res._id}`}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex"
                        title="View Full Report"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
