const mongoose = require('mongoose');

const riskIndicatorSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    severity: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW', 'INFO'], required: true },
    title: { type: String, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false }
);

const tokenContributionSchema = new mongoose.Schema(
  {
    token: { type: String, required: true },
    contribution: { type: Number, required: true },
  },
  { _id: false }
);

const jobAnalysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    companyName: { type: String, trim: true, default: '' },
    recruiterName: { type: String, trim: true, default: '' },
    salaryRange: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    applicationUrl: { type: String, trim: true, default: '' },
    contactEmail: { type: String, trim: true, default: '' },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    requirements: { type: String, default: '' },
    benefits: { type: String, default: '' },

    // ML Prediction Results
    prediction: {
      type: String,
      enum: ['REAL', 'FAKE'],
      required: true,
      index: true,
    },
    fakeProbability: { type: Number, required: true, min: 0, max: 100 },
    realProbability: { type: Number, required: true, min: 0, max: 100 },
    confidence: { type: Number, required: true, min: 0, max: 100 },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      required: true,
      index: true,
    },
    ruleRiskScore: { type: Number, default: 0, min: 0, max: 100 },
    combinedRiskScore: { type: Number, default: 0, min: 0, max: 100 },
    modelUsed: { type: String, default: 'Trained Classifier' },

    // Explainability & Risk Indicators
    riskIndicators: [riskIndicatorSchema],
    mlExplainability: {
      fake_signals: [tokenContributionSchema],
      real_signals: [tokenContributionSchema],
    },
    analysisSummary: { type: String, required: true },
    safetyRecommendations: [{ type: String }],
    modelLimitations: [{ type: String }],
  },
  { timestamps: true }
);

jobAnalysisSchema.index({ createdAt: -1 });
jobAnalysisSchema.index({ title: 'text', companyName: 'text', description: 'text' });

module.exports = mongoose.model('JobAnalysis', jobAnalysisSchema);
