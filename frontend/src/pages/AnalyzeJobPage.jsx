import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScanSearch, Sparkles, AlertCircle } from 'lucide-react';
import api from '../api/client';

const REAL_SAMPLES = [
  {
    title: 'Senior Full-Stack Software Engineer',
    companyName: 'Zoho Corp / CloudScale Chennai',
    recruiterName: 'Karthik Subramanian',
    salaryRange: '₹12,00,000 - ₹18,00,000 / year',
    location: 'Chennai, Tamil Nadu (Hybrid)',
    applicationUrl: 'https://careers.cloudscale.in/jobs/senior-fullstack',
    contactEmail: 'careers@cloudscale.in',
    description:
      'We are seeking an experienced Senior Full-Stack Engineer to design, build, and maintain scalable web applications and RESTful APIs. You will collaborate with product managers, designers, and DevOps engineers in an agile environment, conduct code reviews, and mentor junior developers.',
    requirements:
      "Bachelor's degree in Computer Science or equivalent experience. 4+ years of production experience with React, Node.js, Express, and MongoDB or PostgreSQL.",
    benefits: 'Comprehensive health insurance, PF & gratuity, hybrid work, and annual learning stipend.',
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
      'Join our applied AI research group to build NLP pipelines, evaluate classification models, and deploy production scoring services using Python, Scikit-learn, and PyTorch.',
    requirements:
      'Masters or Bachelors in CS/Statistics, 3+ years building NLP/ML models in Python, strong SQL and experiment tracking skills.',
    benefits: 'Medical insurance for family, flexible hybrid schedule, and conference travel budget.',
  },
  {
    title: 'Cloud DevOps Engineer',
    companyName: 'NexaGrid Systems Pvt Ltd',
    recruiterName: 'Priya Sundaram',
    salaryRange: '₹9,00,000 - ₹14,00,000 / year',
    location: 'Madurai, Tamil Nadu',
    applicationUrl: 'https://jobs.nexagrid.in/devops-engineer',
    contactEmail: 'hr@nexagrid.in',
    description:
      'Automate infrastructure provisioning with Terraform, manage Kubernetes clusters on AWS, and improve CI/CD observability with Prometheus and Grafana.',
    requirements:
      '3+ years in DevOps/SRE roles, AWS Certified Solutions Architect preferred, proficiency in Docker, Kubernetes, and GitHub Actions.',
    benefits: 'Group health insurance, PF, paid parental leave, and wellness reimbursement.',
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
      'Monitor enterprise SIEM alerts, investigate phishing campaigns and anomalous network activity, and coordinate incident response playbooks.',
    requirements:
      '2+ years in Security Operations, CompTIA Security+ or CySA+, hands-on experience with Splunk or Microsoft Sentinel.',
    benefits: 'Full health coverage, certification sponsorship, and 20 days paid vacation.',
  },
  {
    title: 'Java Backend Developer',
    companyName: 'FinCore Banking Solutions',
    recruiterName: 'Ananya Rao',
    salaryRange: '₹8,50,000 - ₹13,50,000 / year',
    location: 'Chennai, Tamil Nadu',
    applicationUrl: 'https://careers.fincoretech.in/java-backend',
    contactEmail: 'careers@fincoretech.in',
    description:
      'Develop high-throughput Spring Boot microservices for payment settlement, write JUnit integration tests, and optimize PostgreSQL queries.',
    requirements:
      'B.E./B.Tech in Computer Science, 3+ years with Java 17+, Spring Boot, Microservices, and Kafka.',
    benefits: 'Group health insurance, performance bonus, and hybrid work policy.',
  },
];

const FAKE_SAMPLES = [
  {
    title: 'Work From Home Data Entry Clerk - Earn ₹35,000 Weekly',
    companyName: 'QuickCash Tamil Nadu',
    recruiterName: 'Mr. Alex Morgan',
    salaryRange: '₹35,000 / week',
    location: 'Chennai, Tamil Nadu (Work From Home)',
    applicationUrl: 'http://bit.ly/fast-income-tn',
    contactEmail: 'fast.hiring.tn@gmail.com',
    description:
      'Immediate start without interview! No experience needed. Earn guaranteed weekly income typing simple forms from home. Kindly contact via WhatsApp or submit your bank account details and pay a refundable ₹1,500 registration fee for your training kit.',
    requirements: 'No experience needed. Must have smartphone and bank account.',
    benefits: 'Unlimited earning potential, daily payouts via wire transfer.',
  },
  {
    title: 'Remote Package Reshipping Coordinator',
    companyName: 'Apex Logistics Express',
    recruiterName: 'HR Manager Kevin',
    salaryRange: '₹40,000 / week',
    location: 'Coimbatore, Tamil Nadu (Remote)',
    applicationUrl: 'http://tinyurl.com/apex-reship-tn',
    contactEmail: 'apex.logistics.hr@yahoo.com',
    description:
      'Receive electronics parcels at your home address, inspect labels, and forward them using prepaid labels. No interview required! Provide passport scan and Aadhaar for instant onboarding.',
    requirements: 'Must be 18+ and able to receive packages at home.',
    benefits: 'Weekly crypto or Western Union payout plus bonus per parcel.',
  },
  {
    title: 'Executive Virtual Assistant - Immediate Hire',
    companyName: 'Meridian Holdings Group',
    recruiterName: 'Sophia Williams',
    salaryRange: '₹12,000 / day',
    location: 'Madurai, Tamil Nadu (Remote)',
    applicationUrl: 'http://192.168.45.12/apply-now',
    contactEmail: 'meridian.hiring2026@outlook.com',
    description:
      'No experience required! We will mail you a cheque to purchase your home office laptop and gift cards for vendor setup. Contact us on Telegram only for immediate hiring.',
    requirements: 'Basic computer literacy, Telegram account.',
    benefits: 'Guaranteed daily income and instant equipment allowance.',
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
      'Earn ₹45,000 weekly from home with zero skills! Pay a ₹1,500 security deposit and share your Aadhaar and bank account number to activate your portal.',
    requirements: 'No qualifications needed, anyone can apply.',
    benefits: 'Guaranteed payout every Friday.',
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
      'Immediate start without interview! Process client cryptocurrency wallet deposits and wire transfers from your personal bank account. Submit driver license front and back to begin.',
    requirements: 'Active personal checking account and Telegram handle.',
    benefits: '10% commission per transfer plus guaranteed weekly base.',
  },
];

export default function AnalyzeJobPage() {
  const navigate = useNavigate();
  const [realIdx, setRealIdx] = useState(0);
  const [fakeIdx, setFakeIdx] = useState(0);
  const [form, setForm] = useState({
    title: '',
    companyName: '',
    recruiterName: '',
    salaryRange: '',
    location: '',
    applicationUrl: '',
    contactEmail: '',
    description: '',
    requirements: '',
    benefits: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const loadSampleReal = () => {
    setForm(REAL_SAMPLES[realIdx]);
    setRealIdx((prev) => (prev + 1) % REAL_SAMPLES.length);
    setError('');
  };

  const loadSampleFake = () => {
    setForm(FAKE_SAMPLES[fakeIdx]);
    setFakeIdx((prev) => (prev + 1) % FAKE_SAMPLES.length);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.description.trim().length < 20) {
      setError('Please enter a job description of at least 20 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/jobs/analyze', form);
      navigate(`/analysis/${res.data.analysis._id}`);
    } catch (err) {
      setError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          'Failed to analyze job posting. Ensure backend and ML service are running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Analyze Job Posting</h1>
          <p className="text-sm text-slate-400 mt-1">
            All fields are required for accurate NLP classification and heuristic risk scoring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadSampleReal}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Sample Real Job ({realIdx + 1}/{REAL_SAMPLES.length})
          </button>
          <button
            type="button"
            onClick={loadSampleFake}
            className="px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium hover:bg-rose-500/20 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Sample Fake Job ({fakeIdx + 1}/{FAKE_SAMPLES.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2.5 text-rose-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Job Title *</label>
            <input
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Software Engineer"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Company Name *</label>
            <input
              name="companyName"
              required
              value={form.companyName}
              onChange={handleChange}
              placeholder="e.g., Acme Corp"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Recruiter Name *</label>
            <input
              name="recruiterName"
              required
              value={form.recruiterName}
              onChange={handleChange}
              placeholder="e.g., John Smith"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Salary Range *</label>
            <input
              name="salaryRange"
              required
              value={form.salaryRange}
              onChange={handleChange}
              placeholder="e.g., ₹6,00,000 - ₹9,50,000 / year"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Job Location *</label>
            <input
              name="location"
              required
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Chennai, Tamil Nadu / Coimbatore"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Contact Email *</label>
            <input
              name="contactEmail"
              type="email"
              required
              value={form.contactEmail}
              onChange={handleChange}
              placeholder="e.g., careers@company.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Application URL *</label>
          <input
            name="applicationUrl"
            required
            value={form.applicationUrl}
            onChange={handleChange}
            placeholder="https://company.com/careers/apply"
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Complete Job Description *</label>
          <textarea
            name="description"
            required
            rows={5}
            value={form.description}
            onChange={handleChange}
            placeholder="Paste the full job description here (minimum 20 characters)..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Requirements / Qualifications *</label>
            <textarea
              name="requirements"
              required
              rows={3}
              value={form.requirements}
              onChange={handleChange}
              placeholder="Skills, education, or years of experience..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Benefits *</label>
            <textarea
              name="benefits"
              required
              rows={3}
              value={form.benefits}
              onChange={handleChange}
              placeholder="Health insurance, PTO, bonuses..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2 transition-colors"
          >
            <ScanSearch className="w-4 h-4" />
            {loading ? 'Running AI & Risk Analysis...' : 'Run AI Fraud Detection'}
          </button>
        </div>
      </form>
    </div>
  );
}
