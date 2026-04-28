const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

const router = express.Router();

// Admin analytics endpoints
router.get('/stats', authenticateToken, requireAdmin, adminController.getAdminStats);
router.get('/analytics/bookings', authenticateToken, requireAdmin, adminController.getBookingAnalytics);
router.get('/analytics/users', authenticateToken, requireAdmin, adminController.getUserAnalytics);
router.get('/analytics/tours', authenticateToken, requireAdmin, adminController.getTourPerformance);
router.get('/export', authenticateToken, requireAdmin, adminController.exportAnalytics);

module.exports = router;
