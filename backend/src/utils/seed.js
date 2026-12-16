require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const seedDefaultUsers = require('./seedAdmin');

async function runSeed() {
  await connectDB();
  await seedDefaultUsers();
  console.log('[SEED] Standalone seed completed.');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('[SEED] Failed:', err.message);
  process.exit(1);
});
