const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['HIGH_RISK_ALERT', 'REPORT_UPDATE', 'SYSTEM_BROADCAST', 'ACCOUNT_SECURITY'],
      default: 'SYSTEM_BROADCAST',
    },
    severity: {
      type: String,
      enum: ['HIGH', 'MEDIUM', 'INFO'],
      default: 'INFO',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    link: {
      type: String,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
