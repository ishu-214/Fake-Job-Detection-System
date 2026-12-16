const mongoose = require('mongoose');

const reportedJobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobAnalysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobAnalysis',
      default: null,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    companyName: { type: String, trim: true, default: '' },
    applicationUrl: { type: String, trim: true, default: '' },
    contactEmail: { type: String, trim: true, default: '' },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      trim: true,
    },
    description: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'verified_fake', 'dismissed'],
      default: 'pending',
      index: true,
    },
    adminNotes: { type: String, trim: true, default: '' },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

reportedJobSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ReportedJob', reportedJobSchema);
