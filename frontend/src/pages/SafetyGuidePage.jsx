import { useState } from 'react';
import { BookOpenCheck, CheckSquare, Square, ShieldAlert } from 'lucide-react';

const CHECKLIST_ITEMS = [
  {
    id: 'fee',
    title: 'Zero Upfront Payments',
    desc: 'Confirm the employer has not asked for registration fees, training kits, background-check payments, or gift cards.',
  },
  {
    id: 'domain',
    title: 'Official Corporate Email & Portal',
    desc: 'Verify the recruiter writes from an official company domain rather than @gmail.com, @yahoo.com, or Telegram/WhatsApp only.',
  },
  {
    id: 'interview',
    title: 'Structured Interview Process',
    desc: 'Legitimate employers conduct live voice or video interviews—never "instant hire via chat" without technical/HR evaluation.',
  },
  {
    id: 'pii',
    title: 'Protect Sensitive PII Until Formal Offer',
    desc: 'Do not share bank account numbers, routing codes, SSN, Aadhaar, or passport scans during initial screening.',
  },
  {
    id: 'salary',
    title: 'Realistic Compensation Benchmarking',
    desc: 'Compare the offered salary against market rates for the stated role and required experience level.',
  },
];

export default function SafetyGuidePage() {
  const [checked, setChecked] = useState({});

  const toggle = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <BookOpenCheck className="w-6 h-6 text-emerald-400" />
          Job Seeker Safety Checklist &amp; Scam Guide
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Complete this 5-point verification checklist before applying or sharing personal documents with any recruiter.
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-white">Pre-Application Verification Progress</p>
          <p className="text-xs text-slate-400">
            {completedCount === CHECKLIST_ITEMS.length
              ? 'All 5 safety checks verified!'
              : `${completedCount} of ${CHECKLIST_ITEMS.length} checks completed`}
          </p>
        </div>
        <div className="text-2xl font-bold text-emerald-400 font-mono">
          {Math.round((completedCount / CHECKLIST_ITEMS.length) * 100)}%
        </div>
      </div>

      <div className="space-y-3">
        {CHECKLIST_ITEMS.map((item) => {
          const isDone = !!checked[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-start gap-3.5 ${
                isDone
                  ? 'bg-emerald-950/25 border-emerald-500/35'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              {isDone ? (
                <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Square className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200 leading-relaxed">
          <p className="font-semibold mb-1">Common Scam Patterns to Watch Out For</p>
          <p>
            1) Advance-fee training/equipment scams • 2) Fake check reimbursement schemes • 3) Parcel reshipping
            (&quot;money/package mule&quot;) roles • 4) Phishing links disguised via URL shorteners.
          </p>
        </div>
      </div>
    </div>
  );
}
