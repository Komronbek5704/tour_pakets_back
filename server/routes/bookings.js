const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, requireAdmin, requireUserOrAdmin } = require('../middleware/auth');
const {
    getAllBookings,
    getBookingById,
    createBooking,
    updateBookingStatus,
    deleteBooking,
    getBookingStats
} = require('../controllers/bookingController');

const router = express.Router();

// Validation rules
const createBookingValidation = [
    body('tour_id')
        .isInt({ min: 1 })
        .withMessage('Tour ID must be a positive integer'),
    body('booking_date')
        .isISO8601()
        .withMessage('Booking date must be a valid date')
        .custom((value) => {
            const bookingDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (bookingDate < today) {
                throw new Error('Booking date cannot be in the past');
            }
            return true;
        })
];

const updateBookingStatusValidation = [
    body('status')
        .isIn(['pending', 'confirmed', 'cancelled'])
        .withMessage('Status must be pending, confirmed, or cancelled')
];

// Routes
router.get('/', authenticateToken, requireUserOrAdmin, getAllBookings);
router.get('/stats', authenticateToken, requireAdmin, getBookingStats);
router.get('/:id', authenticateToken, requireUserOrAdmin, getBookingById);
router.post('/', authenticateToken, requireUserOrAdmin, createBookingValidation, createBooking);
router.put('/:id/status', authenticateToken, requireAdmin, updateBookingStatusValidation, updateBookingStatus);
router.delete('/:id', authenticateToken, requireUserOrAdmin, deleteBooking);

module.exports = router;
