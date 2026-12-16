const express = require('express');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const reportController = require('../controllers/reportController');

const router = express.Router();

/**
 * @swagger
 * /api/reports:
 *   post:
 *     summary: Report a suspicious job posting for admin review
 *     tags: [Reports]
 *     security: [{ bearerAuth: [] }]
 */
router.post(
  '/',
  protect,
  [
    body('jobTitle').trim().isLength({ min: 2 }).withMessage('Job title is required'),
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('contactEmail').trim().isEmail().withMessage('Valid contact email is required'),
    body('applicationUrl').trim().notEmpty().withMessage('Application URL is required'),
    body('reason').trim().isLength({ min: 5 }).withMessage('Please provide a reason (at least 5 characters)'),
    body('description').trim().isLength({ min: 10 }).withMessage('Additional details are required (at least 10 characters)'),
  ],
  validateRequest,
  reportController.createReport
);

/**
 * @swagger
 * /api/reports/mine:
 *   get:
 *     summary: Get reports submitted by the current user
 *     tags: [Reports]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/mine', protect, reportController.getMyReports);
router.delete('/:id', protect, reportController.deleteReport);

module.exports = router;
