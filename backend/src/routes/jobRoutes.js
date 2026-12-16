const express = require('express');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const jobController = require('../controllers/jobController');

const router = express.Router();

/**
 * @swagger
 * /api/jobs/analyze:
 *   post:
 *     summary: Submit a job posting for AI & rule-based fraud analysis
 *     tags: [Jobs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description]
 *             properties:
 *               title: { type: string }
 *               companyName: { type: string }
 *               recruiterName: { type: string }
 *               salaryRange: { type: string }
 *               location: { type: string }
 *               applicationUrl: { type: string }
 *               contactEmail: { type: string }
 *               description: { type: string }
 *               requirements: { type: string }
 *     responses:
 *       201: { description: Analysis completed and saved }
 */
router.post(
  '/analyze',
  protect,
  [
    body('title').trim().isLength({ min: 2, max: 200 }).withMessage('Job title is required (2-200 chars)'),
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('recruiterName').trim().notEmpty().withMessage('Recruiter name is required'),
    body('salaryRange').trim().notEmpty().withMessage('Salary range is required'),
    body('location').trim().notEmpty().withMessage('Job location is required'),
    body('contactEmail').trim().isEmail().withMessage('A valid contact email is required'),
    body('applicationUrl').trim().notEmpty().withMessage('Application URL is required'),
    body('description').trim().isLength({ min: 20 }).withMessage('Job description must be at least 20 characters'),
    body('requirements').trim().notEmpty().withMessage('Job requirements are required'),
    body('benefits').trim().notEmpty().withMessage('Benefits field is required'),
  ],
  validateRequest,
  jobController.analyzeJob
);

/**
 * @swagger
 * /api/jobs/overview:
 *   get:
 *     summary: Get current user's analysis statistics and recent scans
 *     tags: [Jobs]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/overview', protect, jobController.getUserOverview);

/**
 * @swagger
 * /api/jobs/ml-metrics:
 *   get:
 *     summary: Get ML model evaluation and comparison metrics
 *     tags: [Jobs]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/ml-metrics', protect, jobController.getMlMetrics);
router.get('/threat-feed', protect, jobController.getThreatFeed);
router.delete('/threat-feed', protect, jobController.clearThreatFeedDetections);

/**
 * @swagger
 * /api/jobs/history:
 *   get:
 *     summary: Search and filter saved job analyses
 *     tags: [Jobs]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/history', protect, jobController.getHistory);
router.delete('/history', protect, jobController.clearHistory);

/**
 * @swagger
 * /api/jobs/{id}:
 *   get:
 *     summary: Get detailed job analysis by ID
 *     tags: [Jobs]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/:id', protect, jobController.getAnalysisById);

/**
 * @swagger
 * /api/jobs/{id}:
 *   delete:
 *     summary: Delete an analysis record by ID
 *     tags: [Jobs]
 *     security: [{ bearerAuth: [] }]
 */
router.delete('/:id', protect, jobController.deleteAnalysis);

module.exports = router;
