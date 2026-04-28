const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
    getAllTours,
    getTourById,
    createTour,
    updateTour,
    deleteTour
} = require('../controllers/tourController');

const router = express.Router();

// Validation rules
const createTourValidation = [
    body('title')
        .trim()
        .isLength({ min: 3, max: 255 })
        .withMessage('Title must be between 3 and 255 characters'),
    body('description')
        .trim()
        .isLength({ min: 10 })
        .withMessage('Description must be at least 10 characters long'),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('available_slots')
        .isInt({ min: 0 })
        .withMessage('Available slots must be a non-negative integer')
];

const updateTourValidation = [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 3, max: 255 })
        .withMessage('Title must be between 3 and 255 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ min: 10 })
        .withMessage('Description must be at least 10 characters long'),
    body('price')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('available_slots')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Available slots must be a non-negative integer')
];

// Public routes
router.get('/', getAllTours);
router.get('/:id', getTourById);

// Admin only routes
router.post('/', authenticateToken, requireAdmin, createTourValidation, createTour);
router.put('/:id', authenticateToken, requireAdmin, updateTourValidation, updateTour);
router.delete('/:id', authenticateToken, requireAdmin, deleteTour);

module.exports = router;
