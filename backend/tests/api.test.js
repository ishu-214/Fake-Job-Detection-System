const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Mock the ML service HTTP client for isolated backend unit/integration testing
jest.mock('../src/services/mlService', () => ({
  predictJobPosting: jest.fn(async (payload) => {
    const isFake = /upfront fee|registration fee|3000\/week/i.test(
      `${payload.title} ${payload.description} ${payload.salaryRange}`
    );
    return {
      prediction: isFake ? 'FAKE' : 'REAL',
      fake_probability: isFake ? 91.4 : 4.2,
      real_probability: isFake ? 8.6 : 95.8,
      confidence: isFake ? 91.4 : 95.8,
      risk_level: isFake ? 'HIGH' : 'LOW',
      rule_risk_score: isFake ? 65 : 0,
      combined_risk_score: isFake ? 82.16 : 2.73,
      model_used: 'Support Vector Machine',
      ml_explainability: {
        fake_signals: isFake ? [{ token: 'fee', contribution: 0.42 }] : [],
        real_signals: !isFake ? [{ token: 'engineer', contribution: -0.31 }] : [],
      },
      risk_indicators: isFake
        ? [{ category: 'Financial Red Flag', severity: 'HIGH', title: 'Upfront Fee', explanation: 'Fee detected' }]
        : [],
      analysis_summary: isFake ? 'Flagged as likely fraudulent.' : 'Predicted as legitimate.',
      safety_recommendations: ['Verify official company domain.'],
      model_limitations: ['Trained on EMSCAD corpus.'],
    };
  }),
  fetchModelMetrics: jest.fn(async () => ({
    best_model: 'Support Vector Machine',
    model_comparison: [],
  })),
  checkMlHealth: jest.fn(async () => ({ status: 'ok', best_model: 'Support Vector Machine' })),
}));

const app = require('../src/app');
const seedDefaultUsers = require('../src/utils/seedAdmin');

let mongoServer;
let userToken;
let adminToken;
let createdAnalysisId;
let createdReportId;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await seedDefaultUsers();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe('VeriHire AI Backend API', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/auth/register & login flow', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Test Candidate',
      email: 'candidate@example.com',
      password: 'Password123!',
    });
    expect(reg.statusCode).toBe(201);
    expect(reg.body.token).toBeDefined();
    userToken = reg.body.token;

    const loginAdmin = await request(app).post('/api/auth/login').send({
      email: 'admin@jobshield.ai',
      password: 'Admin@1234',
    });
    expect(loginAdmin.statusCode).toBe(200);
    adminToken = loginAdmin.body.token;
  });

  test('POST /api/auth/forgot-password & reset-password flow', async () => {
    const forgot = await request(app).post('/api/auth/forgot-password').send({
      email: 'candidate@example.com',
    });
    expect(forgot.statusCode).toBe(200);
    expect(forgot.body.demoResetToken).toBeDefined();

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.demoResetToken,
      newPassword: 'NewPassword123!',
    });
    expect(reset.statusCode).toBe(200);
  });

  test('POST /api/jobs/analyze validates input and saves analysis', async () => {
    const invalid = await request(app)
      .post('/api/jobs/analyze')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'A', description: 'Too short' });
    expect(invalid.statusCode).toBe(400);

    const valid = await request(app)
      .post('/api/jobs/analyze')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Remote Data Entry Clerk',
        companyName: 'QuickCash LLC',
        recruiterName: 'Alex Morgan',
        salaryRange: '$3000/week',
        location: 'Remote',
        applicationUrl: 'http://bit.ly/fast-hire',
        contactEmail: 'hr@gmail.com',
        description: 'Work from home! Pay a $50 registration fee to start immediately.',
        requirements: 'No experience needed, basic typing skills.',
        benefits: 'Weekly payouts via wire transfer.',
      });
    expect(valid.statusCode).toBe(201);
    expect(valid.body.analysis.prediction).toBe('FAKE');
    createdAnalysisId = valid.body.analysis._id;
  });

  test('GET /api/jobs/history & GET /api/jobs/:id', async () => {
    const hist = await request(app)
      .get('/api/jobs/history?prediction=FAKE')
      .set('Authorization', `Bearer ${userToken}`);
    expect(hist.statusCode).toBe(200);
    expect(hist.body.analyses.length).toBeGreaterThanOrEqual(1);

    const single = await request(app)
      .get(`/api/jobs/${createdAnalysisId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(single.statusCode).toBe(200);
    expect(single.body.analysis.title).toBe('Remote Data Entry Clerk');
  });

  test('POST /api/reports & Admin RBAC enforcement', async () => {
    const rep = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        jobAnalysisId: createdAnalysisId,
        jobTitle: 'Remote Data Entry Clerk',
        companyName: 'QuickCash LLC',
        contactEmail: 'hr@gmail.com',
        applicationUrl: 'http://bit.ly/fast-hire',
        reason: 'Requests upfront registration fee',
        description: 'Asked for $50 registration fee via gift card before onboarding.',
      });
    expect(rep.statusCode).toBe(201);
    createdReportId = rep.body.report._id;

    // Regular user blocked from admin routes
    const forbidden = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.statusCode).toBe(403);

    // Admin can access stats and review report
    const adminStats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminStats.statusCode).toBe(200);
    expect(adminStats.body.stats.totalAnalyses).toBeGreaterThanOrEqual(1);

    const review = await request(app)
      .patch(`/api/admin/reports/${createdReportId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'verified_fake', adminNotes: 'Confirmed advance-fee scam.' });
    expect(review.statusCode).toBe(200);
    expect(review.body.report.status).toBe('verified_fake');
  });

  test('DELETE /api/jobs/:id, /api/reports/:id, /api/admin/reports/:id, /api/admin/activities, /api/jobs/history', async () => {
    const delRep = await request(app)
      .delete(`/api/reports/${createdReportId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(delRep.statusCode).toBe(200);

    const clearAudit = await request(app)
      .delete('/api/admin/activities')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(clearAudit.statusCode).toBe(200);

    const del = await request(app)
      .delete(`/api/jobs/${createdAnalysisId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(del.statusCode).toBe(200);

    const clearHist = await request(app)
      .delete('/api/jobs/history')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(clearHist.statusCode).toBe(200);
  });
});
