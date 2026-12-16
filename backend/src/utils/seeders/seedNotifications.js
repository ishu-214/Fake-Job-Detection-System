const Notification = require('../../models/Notification');

/**
 * Seeds initial security notifications for both Admin and Analyst accounts.
 */
async function seedNotifications(analystId, adminId) {
  const count = await Notification.countDocuments();
  if (count > 0) return;

  const docs = [];
  if (analystId) {
    docs.push(
      {
        userId: analystId,
        type: 'HIGH_RISK_ALERT',
        severity: 'HIGH',
        title: 'High-Risk Fraud Posting Flagged',
        message:
          "Your scan for 'Work From Home Data Entry Clerk - Earn $3000 Weekly' scored 95.18% fake probability with 3 severe red flags.",
        link: '/history',
        isRead: false,
      },
      {
        userId: analystId,
        type: 'REPORT_UPDATE',
        severity: 'INFO',
        title: 'Reported Job Verified as Fake',
        message:
          "Administrator reviewed your report for 'Work From Home Data Entry Clerk' and confirmed it as an advance-fee scam.",
        link: '/reports',
        isRead: false,
      }
    );
  }
  if (adminId) {
    docs.push(
      {
        userId: adminId,
        type: 'SYSTEM_BROADCAST',
        severity: 'INFO',
        title: 'ML Model Service Active (Calibrated SVM)',
        message:
          'Calibrated Support Vector Machine (88.61% F1-Fake, 99.50% ROC-AUC) is online and ready for real-time predictions.',
        link: '/models',
        isRead: false,
      },
      {
        userId: adminId,
        type: 'HIGH_RISK_ALERT',
        severity: 'MEDIUM',
        title: 'Pending Suspicious Job Reports',
        message: 'New user-submitted job reports are awaiting administrator review in the Admin Console.',
        link: '/admin',
        isRead: false,
      }
    );
  }

  if (docs.length > 0) {
    await Notification.insertMany(docs);
  }
}

module.exports = seedNotifications;
