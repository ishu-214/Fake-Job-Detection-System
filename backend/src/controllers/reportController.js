const ReportedJob = require('../models/ReportedJob');

exports.createReport = async (req, res, next) => {
  try {
    const {
      jobAnalysisId = null,
      jobTitle,
      companyName = '',
      applicationUrl = '',
      contactEmail = '',
      reason,
      description = '',
    } = req.body;

    const report = await ReportedJob.create({
      userId: req.user._id,
      jobAnalysisId: jobAnalysisId || null,
      jobTitle,
      companyName,
      applicationUrl,
      contactEmail,
      reason,
      description,
      status: 'pending',
    });

    res.status(201).json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

exports.getMyReports = async (req, res, next) => {
  try {
    const reports = await ReportedJob.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, reports });
  } catch (err) {
    next(err);
  }
};

exports.deleteReport = async (req, res, next) => {
  try {
    const report = await ReportedJob.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }
    if (report.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this report.' });
    }
    await report.deleteOne();
    res.status(200).json({ success: true, message: 'Report deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
