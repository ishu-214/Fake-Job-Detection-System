const seedUsers = require('./seeders/seedUsers');
const seedJobAnalyses = require('./seeders/seedJobAnalyses');
const seedReportedJobs = require('./seeders/seedReportedJobs');
const seedAdminActivities = require('./seeders/seedAdminActivities');
const seedNotifications = require('./seeders/seedNotifications');

/**
 * Orchestrates modular database seeding across Users, JobAnalyses,
 * ReportedJobs, and AdminActivities without logging sensitive credentials.
 */
async function seedDefaultUsers() {
  const { admin, analyst, seeded } = await seedUsers();
  const analyses = await seedJobAnalyses(analyst?._id);
  await seedReportedJobs(analyst?._id, admin?._id, analyses);
  await seedAdminActivities(admin?._id);
  await seedNotifications(analyst?._id, admin?._id);

  if (seeded) {
    console.log('[SEED] Database initialized across all modules (Users, Analyses, Reports, Audit Logs, Notifications).');
  }
}

module.exports = seedDefaultUsers;
