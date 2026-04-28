const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, requireUserOrAdmin } = require('../middleware/auth');
const paymentController = require('../controllers/paymentController');

const router = express.Router();

// Validation rules
const processPaymentValidation = [
    body('bookingId')
        .isInt({ min: 1 })
        .withMessage('Booking ID must be a positive integer'),
    body('provider')
        .optional()
        .isIn(['demo', 'click', 'payme'])
        .withMessage('Provider must be demo, click, or payme'),
    body('method')
        .optional()
        .isLength({ min: 2, max: 50 })
        .withMessage('Payment method must be between 2 and 50 characters'),
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number')
];

const refundPaymentValidation = [
    body('bookingId')
        .isInt({ min: 1 })
        .withMessage('Booking ID must be a positive integer'),
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number')
];

const calculateFeesValidation = [
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('provider')
        .isIn(['demo', 'click', 'payme'])
        .withMessage('Provider must be demo, click, or payme')
];

// Payment routes
router.post('/pay', authenticateToken, requireUserOrAdmin, processPaymentValidation, paymentController.processPayment);
router.get('/status/:bookingId', authenticateToken, requireUserOrAdmin, paymentController.getPaymentStatus);
router.get('/methods', paymentController.getPaymentMethods);
router.post('/fees', calculateFeesValidation, paymentController.calculateFees);
router.post('/refund', authenticateToken, requireUserOrAdmin, refundPaymentValidation, paymentController.refundPayment);

module.exports = router;
