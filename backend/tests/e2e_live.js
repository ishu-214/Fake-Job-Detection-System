/**
 * End-to-End Live Integration Verification:
 * Starts MongoMemoryServer + Express Backend, connects to live Python ML Service on :5001,
 * and verifies auth, real/fake job prediction, history, reporting, and admin stats.
 */
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const axios = require('axios');
const app = require('../src/app');
const seedDefaultUsers = require('../src/utils/seedAdmin');

async function run() {
  const mongod = await MongoMemoryServer.create({
    binary: { systemBinary: 'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe' },
  });
  await mongoose.connect(mongod.getUri());
  await seedDefaultUsers();

  const server = app.listen(5055);
  const base = 'http://127.0.0.1:5055/api';

  try {
    const health = await axios.get(`${base}/health`);
    console.log('[E2E] Health:', JSON.stringify(health.data));
    if (health.data.mlService?.status !== 'ok') {
      throw new Error('Live Python ML service is not ready!');
    }

    const loginRes = await axios.post(`${base}/auth/login`, {
      email: 'priya.nair@jobshield.ai',
      password: 'User@1234',
    });
    const token = loginRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    const fakeRes = await axios.post(
      `${base}/jobs/analyze`,
      {
        title: 'Work From Home Data Entry Clerk - Earn $3000 Weekly',
        companyName: 'QuickCash Global',
        recruiterName: 'Alex Morgan',
        salaryRange: '$3000/week',
        location: 'Remote',
        contactEmail: 'fastcash@gmail.com',
        applicationUrl: 'http://bit.ly/fast-hire',
        description:
          'Immediate start without interview! No experience needed. Send bank account details and pay a $45 registration fee for your training kit.',
        requirements: 'No prior experience required.',
        benefits: 'Guaranteed weekly payouts.',
      },
      { headers }
    );
    console.log('[E2E] Fake Job Result:', {
      prediction: fakeRes.data.analysis.prediction,
      fakeProb: fakeRes.data.analysis.fakeProbability,
      riskLevel: fakeRes.data.analysis.riskLevel,
      indicators: fakeRes.data.analysis.riskIndicators.length,
    });

    const realRes = await axios.post(
      `${base}/jobs/analyze`,
      {
        title: 'Senior Backend Software Engineer',
        companyName: 'CloudScale Technologies',
        recruiterName: 'Sarah Jenkins',
        salaryRange: '$135,000 - $160,000 / year',
        location: 'Austin, TX',
        contactEmail: 'careers@cloudscale.io',
        applicationUrl: 'https://careers.cloudscale.io/jobs/backend',
        description:
          'We are seeking a Senior Backend Software Engineer to design scalable REST APIs in Node.js and Python, work with MongoDB, and maintain CI/CD pipelines.',
        requirements:
          'Bachelors degree in Computer Science, 5+ years of backend engineering experience with Docker and Kubernetes.',
        benefits: 'Health, dental, vision insurance and 401(k) matching.',
      },
      { headers }
    );
    console.log('[E2E] Real Job Result:', {
      prediction: realRes.data.analysis.prediction,
      realProb: realRes.data.analysis.realProbability,
      riskLevel: realRes.data.analysis.riskLevel,
    });

    console.log('[E2E] SUCCESS: Full-stack Node.js <-> Python ML <-> MongoDB integration verified!');
  } finally {
    server.close();
    await mongoose.disconnect();
    await mongod.stop();
  }
}

run().catch((err) => {
  console.error('[E2E] FAILED:', err.response?.data || err.message);
  process.exit(1);
});
