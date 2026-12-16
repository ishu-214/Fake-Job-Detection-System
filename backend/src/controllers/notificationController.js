const Notification = require('../models/Notification');
const User = require('../models/User');

exports.getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    res.status(200).json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (err) {
    next(err);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    if (notif.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    notif.isRead = true;
    await notif.save();
    res.status(200).json({ success: true, notification: notif });
  } catch (err) {
    next(err);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    if (notif.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    await notif.deleteOne();
    res.status(200).json({ success: true, message: 'Notification deleted.' });
  } catch (err) {
    next(err);
  }
};

exports.broadcastAlert = async (req, res, next) => {
  try {
    const { title, message, severity = 'INFO', link = '/threat-feed' } = req.body;
    const activeUsers = await User.find({ isActive: true }).select('_id');
    const docs = activeUsers.map((u) => ({
      userId: u._id,
      type: 'SYSTEM_BROADCAST',
      severity,
      title,
      message,
      link: link || (severity === 'HIGH' ? '/threat-feed' : '/analyze'),
    }));

    await Notification.insertMany(docs);
    res.status(201).json({
      success: true,
      message: `Broadcast notification sent to ${docs.length} active user(s).`,
    });
  } catch (err) {
    next(err);
  }
};
