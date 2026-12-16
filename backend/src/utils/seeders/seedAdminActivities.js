const AdminActivity = require('../../models/AdminActivity');

/**
 * Seeds initial admin audit trail entries for the Admin Console.
 */
async function seedAdminActivities(adminId) {
  const count = await AdminActivity.countDocuments();
  if (count > 0 || !adminId) return;

  await AdminActivity.insertMany([
    {
      adminId,
      action: 'SYSTEM_INITIALIZED',
      targetType: 'System',
      targetId: 'ml-service',
      details: 'Calibrated Support Vector Machine model verified and connected.',
    },
    {
      adminId,
      action: 'REPORT_REVIEWED',
      targetType: 'ReportedJob',
      targetId: 'seed-report-1',
      details: "Marked 'Work From Home Data Entry Clerk' as verified_fake.",
    },
  ]);
}

module.exports = seedAdminActivities;
