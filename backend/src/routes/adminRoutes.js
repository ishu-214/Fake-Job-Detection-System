const express = require('express');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

const router = express.Router();

router.use(protect, authorize('admin'));

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Get system-wide analytics and ML service status (Admin only)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/stats', adminController.getDashboardStats);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: List all registered users (Admin only)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/users', adminController.getUsers);

router.patch('/users/:id/toggle-status', adminController.toggleUserStatus);

/**
 * @swagger
 * /api/admin/reports:
 *   get:
 *     summary: List all suspicious job reports (Admin only)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/reports', adminController.getAllReports);

router.patch(
  '/reports/:id',
  [
    body('status')
      .isIn(['pending', 'under_review', 'verified_fake', 'dismissed'])
      .withMessage('Invalid report status'),
  ],
  validateRequest,
  adminController.updateReportStatus
);

router.delete('/reports/:id', adminController.deleteReport);
router.get('/model-performance', adminController.getModelPerformance);
router.get('/activities', adminController.getActivities);
router.delete('/activities', adminController.clearActivities);

module.exports = router;
