import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ScanSearch,
  Cpu,
  AlertTriangle,
  BarChart3,
  FileText,
  ArrowRight,
  Lock,
} from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      icon: Cpu,
      title: 'NLP & TF-IDF Classification',
      desc: 'Trained on 17,599 deduplicated EMSCAD job postings comparing Logistic Regression, Naive Bayes, Random Forest, and Calibrated SVM.',
    },
    {
      icon: AlertTriangle,
      title: 'Explainable Risk Indicators',
      desc: 'Separates ML probabilities from rule-based red flags: upfront fee requests, PII harvesting, webmail domains, and URL shorteners.',
    },
    {
      icon: BarChart3,
      title: 'Risk Score Dashboard',
      desc: 'Interactive probability breakdowns, token-level ML signal attribution, and clear REAL vs FAKE visual indicators.',
    },
    {
      icon: FileText,
      title: 'Downloadable Safety Reports',
      desc: 'Export complete, print-ready PDF and JSON audit reports containing predictions, indicators, and safety recommendations.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">JobShield AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold mb-6">
            <Lock className="w-3.5 h-3.5" />
            AI-Powered Recruitment Fraud Prevention
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Detect Fake Job Postings Before You{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Apply or Share Data
            </span>
          </h1>
          <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            JobShield AI combines Natural Language Processing, TF-IDF machine learning classification, and
            transparent rule-based risk analysis to evaluate job descriptions, recruiter emails, salaries,
            and application URLs in seconds.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950/50 transition-all"
            >
              <ScanSearch className="w-5 h-5" />
              Analyze a Job Posting
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold border border-slate-700 transition-all"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Architecture & Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">End-to-End Fraud Intelligence</h2>
            <p className="mt-2 text-slate-400 text-sm sm:text-base">
              Built on a decoupled React, Node.js/Express, MongoDB, and Python Scikit-learn architecture.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/30 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-white text-base mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 border-t border-slate-800/80 text-center text-xs text-slate-500">
        JobShield AI — Final Year Computer Science & Engineering Project • Academic & Research Demonstration
      </footer>
    </div>
  );
}
