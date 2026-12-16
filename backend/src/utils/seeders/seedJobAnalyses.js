const JobAnalysis = require('../../models/JobAnalysis');

/**
 * Seeds sample job analysis records for Dashboard & History modules.
 */
async function seedJobAnalyses(userId) {
  const count = await JobAnalysis.countDocuments();
  if (count > 0 || !userId) {
    return await JobAnalysis.find().limit(4);
  }

  const records = [
    {
      userId,
      title: 'Senior Full-Stack Software Engineer',
      companyName: 'CloudScale Technologies',
      recruiterName: 'Sarah Jenkins',
      salaryRange: '₹12,00,000 - ₹18,00,000 / year',
      location: 'Chennai, Tamil Nadu (Hybrid)',
      applicationUrl: 'https://careers.cloudscale.io/jobs/backend-engineer',
      contactEmail: 'careers@cloudscale.io',
      description:
        'Design and build scalable RESTful APIs and React web applications in an agile engineering team.',
      requirements: 'B.S. in Computer Science, 4+ years with Node.js, React, and MongoDB.',
      benefits: 'Health, dental, vision insurance, 401(k) match, and annual learning stipend.',
      prediction: 'REAL',
      fakeProbability: 6.4,
      realProbability: 93.6,
      confidence: 93.6,
      riskLevel: 'LOW',
      ruleRiskScore: 0,
      combinedRiskScore: 4.16,
      modelUsed: 'Support Vector Machine',
      riskIndicators: [
        {
          category: 'Verification Scope Note',
          severity: 'INFO',
          title: 'Company Identity Not Externally Verified',
          explanation:
            "'CloudScale Technologies' is evaluated using ML text patterns and heuristic rules only. No external corporate registry API is integrated.",
        },
      ],
      mlExplainability: {
        fake_signals: [],
        real_signals: [
          { token: 'engineering', contribution: -0.34 },
          { token: 'experience', contribution: -0.28 },
        ],
      },
      analysisSummary:
        'The ML classifier predicts REAL (93.6% confidence) with minimal rule-based risk indicators detected.',
      safetyRecommendations: [
        'Verify the application URL uses HTTPS and belongs to the official employer.',
      ],
      modelLimitations: [
        'Trained on EMSCAD (2012-2014 English job postings); modern scam phrasing may evolve over time.',
      ],
    },
    {
      userId,
      title: 'Work From Home Data Entry Clerk - Earn ₹35,000 Weekly',
      companyName: 'QuickCash Tamil Nadu',
      recruiterName: 'Alex Morgan',
      salaryRange: '₹35,000 / week',
      location: 'Chennai, Tamil Nadu (Remote)',
      applicationUrl: 'http://bit.ly/fast-income-apply',
      contactEmail: 'fast.hiring.desk@gmail.com',
      description:
        'Immediate start without interview! No experience needed. Submit bank account details and pay a $45 registration fee for your training kit.',
      requirements: '',
      benefits: 'Guaranteed weekly income via wire transfer.',
      prediction: 'FAKE',
      fakeProbability: 95.18,
      realProbability: 4.82,
      confidence: 95.18,
      riskLevel: 'HIGH',
      ruleRiskScore: 85,
      combinedRiskScore: 95.18,
      modelUsed: 'Support Vector Machine',
      riskIndicators: [
        {
          category: 'Financial Red Flag',
          severity: 'HIGH',
          title: 'Upfront Payment or Fee Request Detected',
          explanation: 'Mentions a $45 registration fee and wire transfer.',
        },
        {
          category: 'Privacy & Identity Risk',
          severity: 'HIGH',
          title: 'Request for Sensitive Personal Information',
          explanation: 'Requests bank account details prior to formal onboarding.',
        },
        {
          category: 'Link Security',
          severity: 'HIGH',
          title: 'URL Shortener Used (bit.ly)',
          explanation: 'Shortened URLs obscure the true destination domain.',
        },
      ],
      mlExplainability: {
        fake_signals: [
          { token: 'weekly', contribution: 0.45 },
          { token: 'data entry', contribution: 0.39 },
        ],
        real_signals: [],
      },
      analysisSummary:
        'The ML classifier flagged this posting as likely fraudulent (95.2% fake probability) with 3 rule-based warning indicators.',
      safetyRecommendations: [
        'Do not pay any registration, training, or equipment fees.',
        'Do not share bank details or government IDs.',
      ],
      modelLimitations: [
        'No external corporate registry or live domain WHOIS verification is integrated.',
      ],
    },
    {
      userId,
      title: 'Junior Cloud Operations Analyst',
      companyName: 'FinEdge Systems',
      recruiterName: 'Rohan Kapoor',
      salaryRange: '₹7,50,000 - ₹10,50,000 / year',
      location: 'Coimbatore, Tamil Nadu',
      applicationUrl: 'https://finedgesystems.com/careers/cloud-ops',
      contactEmail: 'talent@finedgesystems.com',
      description:
        'Monitor Kubernetes clusters, automate deployment pipelines, and collaborate with SRE teams on incident response.',
      requirements: '1-2 years Linux administration, AWS/GCP basics, and Python scripting.',
      benefits: 'Medical coverage, hybrid work flexibility, and certification reimbursement.',
      prediction: 'REAL',
      fakeProbability: 11.2,
      realProbability: 88.8,
      confidence: 88.8,
      riskLevel: 'LOW',
      ruleRiskScore: 0,
      combinedRiskScore: 7.28,
      modelUsed: 'Support Vector Machine',
      riskIndicators: [],
      mlExplainability: {
        fake_signals: [],
        real_signals: [
          { token: 'kubernetes', contribution: -0.25 },
          { token: 'scripting', contribution: -0.19 },
        ],
      },
      analysisSummary:
        'The ML classifier predicts REAL (88.8% confidence) with minimal rule-based risk indicators detected.',
      safetyRecommendations: [
        'Never share sensitive financial information prior to a signed offer.',
      ],
      modelLimitations: [
        'Trained on EMSCAD (2012-2014 English job postings).',
      ],
    },
  ];

  return await JobAnalysis.insertMany(records);
}

module.exports = seedJobAnalyses;
