const express = require('express');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const notificationController = require('../controllers/notificationController');

const router = express.Router();

router.get('/', protect, notificationController.getMyNotifications);
router.patch('/read-all', protect, notificationController.markAllAsRead);
router.patch('/:id/read', protect, notificationController.markAsRead);
router.delete('/:id', protect, notificationController.deleteNotification);

router.post(
  '/broadcast',
  protect,
  authorize('admin'),
  [
    body('title').trim().isLength({ min: 3 }).withMessage('Title is required (min 3 chars)'),
    body('message').trim().isLength({ min: 5 }).withMessage('Message is required (min 5 chars)'),
    body('severity').optional().isIn(['HIGH', 'MEDIUM', 'INFO']),
  ],
  validateRequest,
  notificationController.broadcastAlert
);

module.exports = router;
