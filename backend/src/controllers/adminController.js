const User = require('../models/User');
const JobAnalysis = require('../models/JobAnalysis');
const ReportedJob = require('../models/ReportedJob');
const AdminActivity = require('../models/AdminActivity');
const Notification = require('../models/Notification');
const { fetchModelMetrics, checkMlHealth } = require('../services/mlService');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalScans,
      uniqueJobsAgg,
      highRiskCount,
      totalReports,
      pendingReports,
      verifiedFakeReports,
      mlHealth,
      recentAnalyses,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      JobAnalysis.countDocuments(),
      JobAnalysis.aggregate([
        { $sort: { updatedAt: -1 } },
        {
          $group: {
            _id: {
              title: { $toLower: '$title' },
              company: { $toLower: '$companyName' },
            },
            prediction: { $first: '$prediction' },
          },
        },
        {
          $group: {
            _id: '$prediction',
            count: { $sum: 1 },
          },
        },
      ]),
      JobAnalysis.countDocuments({ riskLevel: 'HIGH' }),
      ReportedJob.countDocuments(),
      ReportedJob.countDocuments({ status: { $in: ['pending', 'under_review'] } }),
      ReportedJob.countDocuments({ status: 'verified_fake' }),
      checkMlHealth(),
      JobAnalysis.find().populate('userId', 'name email').sort({ createdAt: -1 }).limit(8),
    ]);

    const realPredictions = uniqueJobsAgg.find((g) => g._id === 'REAL')?.count || 0;
    const fakePredictions = uniqueJobsAgg.find((g) => g._id === 'FAKE')?.count || 0;
    const totalAnalyses = realPredictions + fakePredictions;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalAnalyses,
        totalScans,
        realPredictions,
        fakePredictions,
        highRiskCount,
        totalReports,
        pendingReports,
        verifiedFakeReports,
        mlServiceStatus: mlHealth.status || 'unknown',
        bestModel: mlHealth.best_model || null,
      },
      recentAnalyses,
    });
  } catch (err) {
    next(err);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (target._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own admin account.' });
    }

    target.isActive = !target.isActive;
    await target.save();

    await AdminActivity.create({
      adminId: req.user._id,
      action: target.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      targetType: 'User',
      targetId: target._id.toString(),
      details: `${target.email} set to isActive=${target.isActive}`,
    });

    res.status(200).json({ success: true, user: target });
  } catch (err) {
    next(err);
  }
};

exports.getAllReports = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const query = status ? { status } : {};
    const reports = await ReportedJob.find(query)
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, reports });
  } catch (err) {
    next(err);
  }
};

exports.updateReportStatus = async (req, res, next) => {
  try {
    const { status, adminNotes = '' } = req.body;
    const report = await ReportedJob.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Reported job not found.' });
    }

    report.status = status;
    report.adminNotes = adminNotes;
    report.reviewedBy = req.user._id;
    await report.save();

    // If admin verifies a reported job as FAKE and it links to a JobAnalysis, update the analysis verdict too
    if (status === 'verified_fake' && report.jobAnalysisId) {
      await JobAnalysis.findByIdAndUpdate(report.jobAnalysisId, {
        prediction: 'FAKE',
        riskLevel: 'HIGH',
      });
    }

    await AdminActivity.create({
      adminId: req.user._id,
      action: 'REPORT_REVIEWED',
      targetType: 'ReportedJob',
      targetId: report._id.toString(),
      details: `Updated report '${report.jobTitle}' to status '${status}'`,
    });

    if (report.userId) {
      await Notification.create({
        userId: report.userId,
        type: 'REPORT_UPDATE',
        severity: status === 'verified_fake' ? 'HIGH' : 'INFO',
        title: `Report Status Updated: ${report.jobTitle}`,
        message: `An administrator marked your suspicious job report as '${status.replace('_', ' ')}'.`,
        link: '/reports',
      });
    }

    res.status(200).json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

exports.getModelPerformance = async (req, res, next) => {
  try {
    const metrics = await fetchModelMetrics();
    res.status(200).json({ success: true, metrics });
  } catch (err) {
    next(err);
  }
};

exports.getActivities = async (req, res, next) => {
  try {
    const activities = await AdminActivity.find()
      .populate('adminId', 'name email')
      .sort({ createdAt: -1 })
      .limit(30);
    res.status(200).json({ success: true, activities });
  } catch (err) {
    next(err);
  }
};

exports.deleteReport = async (req, res, next) => {
  try {
    const report = await ReportedJob.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Reported job not found.' });
    }
    await report.deleteOne();
    res.status(200).json({ success: true, message: 'Reported job deleted.' });
  } catch (err) {
    next(err);
  }
};

exports.clearActivities = async (req, res, next) => {
  try {
    await AdminActivity.deleteMany({});
    res.status(200).json({ success: true, message: 'Audit log cleared.' });
  } catch (err) {
    next(err);
  }
};
