const ReportedJob = require('../../models/ReportedJob');

/**
 * Seeds sample suspicious job reports for Reporting & Admin Review modules.
 */
async function seedReportedJobs(userId, adminId, analyses = []) {
  const count = await ReportedJob.countDocuments();
  if (count > 0 || !userId) return;

  const fakeAnalysis = analyses.find((a) => a.prediction === 'FAKE') || null;

  await ReportedJob.insertMany([
    {
      userId,
      jobAnalysisId: fakeAnalysis ? fakeAnalysis._id : null,
      jobTitle: 'Work From Home Data Entry Clerk - Earn $3000 Weekly',
      companyName: 'QuickCash Global',
      applicationUrl: 'http://bit.ly/fast-income-apply',
      contactEmail: 'fast.hiring.desk@gmail.com',
      reason: 'Requested $45 upfront registration fee and bank routing details via Gmail.',
      description: 'Candidate was asked to pay via gift card before receiving training materials.',
      status: 'verified_fake',
      adminNotes: 'Confirmed advance-fee recruitment scam pattern.',
      reviewedBy: adminId || null,
    },
    {
      userId,
      jobTitle: 'Remote Package Reshipping Coordinator',
      companyName: 'Apex Logistics Hub',
      applicationUrl: 'http://apex-ship-careers.xyz/apply',
      contactEmail: 'hr.apexlogistics@yahoo.com',
      reason: 'Suspected parcel-mule operation with Telegram-only onboarding.',
      description: 'Asked applicant to receive electronics at home and forward internationally.',
      status: 'pending',
    },
    {
      userId,
      jobTitle: 'Executive Virtual Assistant (Immediate Hire)',
      companyName: 'Meridian Holdings',
      contactEmail: 'meridian.hr.desk@outlook.com',
      reason: 'Sent fake check for home office equipment purchase.',
      status: 'under_review',
    },
  ]);
}

module.exports = seedReportedJobs;
