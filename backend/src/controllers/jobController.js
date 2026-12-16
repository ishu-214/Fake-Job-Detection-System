const JobAnalysis = require('../models/JobAnalysis');
const ReportedJob = require('../models/ReportedJob');
const Notification = require('../models/Notification');
const { predictJobPosting, fetchModelMetrics } = require('../services/mlService');

exports.analyzeJob = async (req, res, next) => {
  try {
    const {
      title,
      companyName = '',
      recruiterName = '',
      salaryRange = '',
      location = '',
      applicationUrl = '',
      contactEmail = '',
      description,
      requirements = '',
      benefits = '',
    } = req.body;

    // Delegate ML prediction + risk analysis to Python ML service
    const mlResult = await predictJobPosting({
      title,
      companyName,
      recruiterName,
      salaryRange,
      location,
      applicationUrl,
      contactEmail,
      description,
      requirements,
      benefits,
    });

    const analysisPayload = {
      userId: req.user._id,
      title,
      companyName,
      recruiterName,
      salaryRange,
      location,
      applicationUrl,
      contactEmail,
      description,
      requirements,
      benefits,
      prediction: mlResult.prediction,
      fakeProbability: mlResult.fake_probability,
      realProbability: mlResult.real_probability,
      confidence: mlResult.confidence,
      riskLevel: mlResult.risk_level,
      ruleRiskScore: mlResult.rule_risk_score,
      combinedRiskScore: mlResult.combined_risk_score,
      modelUsed: mlResult.model_used,
      riskIndicators: mlResult.risk_indicators || [],
      mlExplainability: mlResult.ml_explainability || { fake_signals: [], real_signals: [] },
      analysisSummary: mlResult.analysis_summary,
      safetyRecommendations: mlResult.safety_recommendations || [],
      modelLimitations: mlResult.model_limitations || [],
    };

    // Deduplicate: if this user already analyzed the exact same job title + company, update it instead of creating duplicates
    const existing = await JobAnalysis.findOne({
      userId: req.user._id,
      title: { $regex: new RegExp(`^${title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      companyName: { $regex: new RegExp(`^${companyName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });

    const saved = existing
      ? await JobAnalysis.findByIdAndUpdate(existing._id, analysisPayload, { new: true })
      : await JobAnalysis.create(analysisPayload);

    if (saved.prediction === 'FAKE' || saved.riskLevel === 'HIGH') {
      await Notification.create({
        userId: req.user._id,
        type: 'HIGH_RISK_ALERT',
        severity: 'HIGH',
        title: `High-Risk Job Flagged: ${saved.title}`,
        message: `AI detected ${saved.fakeProbability}% fake probability (${saved.riskLevel} risk). Avoid sharing PII or paying upfront fees.`,
        link: `/analysis/${saved._id}`,
      });
    }

    res.status(201).json({
      success: true,
      analysis: saved,
    });
  } catch (err) {
    next(err);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const { search = '', prediction = '', riskLevel = '', page = 1, limit = 20 } = req.query;
    const query = {};

    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    if (prediction && ['REAL', 'FAKE'].includes(prediction.toUpperCase())) {
      query.prediction = prediction.toUpperCase();
    }
    if (riskLevel && ['LOW', 'MEDIUM', 'HIGH'].includes(riskLevel.toUpperCase())) {
      query.riskLevel = riskLevel.toUpperCase();
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { companyName: regex }, { location: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      JobAnalysis.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      JobAnalysis.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      analyses: items,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await JobAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Job analysis record not found.' });
    }
    if (analysis.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this analysis.' });
    }
    res.status(200).json({ success: true, analysis });
  } catch (err) {
    next(err);
  }
};

exports.deleteAnalysis = async (req, res, next) => {
  try {
    const analysis = await JobAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Job analysis record not found.' });
    }
    if (analysis.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this analysis.' });
    }
    await analysis.deleteOne();
    res.status(200).json({ success: true, message: 'Analysis record deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

exports.clearHistory = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
    await JobAnalysis.deleteMany(query);
    res.status(200).json({ success: true, message: 'All analysis history cleared.' });
  } catch (err) {
    next(err);
  }
};

exports.getUserOverview = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const [allUserDocs, totalAnalyses, fakeCount, realCount, highRiskCount, mediumRiskCount, lowRiskCount, recentAnalyses] =
      await Promise.all([
        JobAnalysis.find(query).select('fakeProbability riskIndicators'),
        JobAnalysis.countDocuments(query),
        JobAnalysis.countDocuments({ ...query, prediction: 'FAKE' }),
        JobAnalysis.countDocuments({ ...query, prediction: 'REAL' }),
        JobAnalysis.countDocuments({ ...query, riskLevel: 'HIGH' }),
        JobAnalysis.countDocuments({ ...query, riskLevel: 'MEDIUM' }),
        JobAnalysis.countDocuments({ ...query, riskLevel: 'LOW' }),
        JobAnalysis.find(query).sort({ createdAt: -1 }).limit(5),
      ]);

    const avgFakeProbability =
      allUserDocs.length > 0
        ? Number(
            (allUserDocs.reduce((acc, d) => acc + (d.fakeProbability || 0), 0) / allUserDocs.length).toFixed(2)
          )
        : 0;

    let totalRiskFlags = 0;
    const categoryCounts = {};
    for (const doc of allUserDocs) {
      for (const ind of doc.riskIndicators || []) {
        if (ind.severity !== 'INFO') {
          totalRiskFlags += 1;
          categoryCounts[ind.category] = (categoryCounts[ind.category] || 0) + 1;
        }
      }
    }

    const topRiskCategory =
      Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None Detected';

    res.status(200).json({
      success: true,
      stats: {
        totalAnalyses,
        fakeCount,
        realCount,
        highRiskCount,
        mediumRiskCount,
        lowRiskCount,
        avgFakeProbability,
        totalRiskFlags,
        topRiskCategory,
      },
      recentAnalyses,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMlMetrics = async (req, res, next) => {
  try {
    const metrics = await fetchModelMetrics();
    res.status(200).json({ success: true, metrics });
  } catch (err) {
    next(err);
  }
};

exports.getThreatFeed = async (req, res, next) => {
  try {
    const [confirmedScams, highRiskScans] = await Promise.all([
      ReportedJob.find({ status: 'verified_fake' })
        .select('jobTitle companyName contactEmail applicationUrl reason createdAt')
        .sort({ createdAt: -1 })
        .limit(15),
      JobAnalysis.find({ prediction: 'FAKE' })
        .select('title companyName contactEmail fakeProbability riskLevel createdAt')
        .sort({ createdAt: -1 })
        .limit(15),
    ]);
    res.status(200).json({ success: true, confirmedScams, highRiskScans });
  } catch (err) {
    next(err);
  }
};

exports.clearThreatFeedDetections = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? { prediction: 'FAKE' } : { userId: req.user._id, prediction: 'FAKE' };
    await JobAnalysis.deleteMany(query);
    res.status(200).json({ success: true, message: 'Recent high-risk detections cleared.' });
  } catch (err) {
    next(err);
  }
};
