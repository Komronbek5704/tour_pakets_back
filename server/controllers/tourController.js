const { pool } = require('../config/db');
const { validationResult } = require('express-validator');

// Get all tours
const getAllTours = async (req, res) => {
    try {
        const [tours] = await pool.execute(
            'SELECT * FROM tours ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            data: {
                tours
            }
        });
    } catch (error) {
        console.error('Get tours error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get tours',
            error: error.message
        });
    }
};

// Get tour by ID
const getTourById = async (req, res) => {
    try {
        const { id } = req.params;

        const [tours] = await pool.execute(
            'SELECT * FROM tours WHERE id = ?',
            [id]
        );

        if (tours.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tour not found'
            });
        }

        res.json({
            success: true,
            data: {
                tour: tours[0]
            }
        });
    } catch (error) {
        console.error('Get tour error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get tour',
            error: error.message
        });
    }
};

// Create new tour (admin only)
const createTour = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { title, description, price, available_slots } = req.body;

        const [result] = await pool.execute(
            'INSERT INTO tours (title, description, price, available_slots) VALUES (?, ?, ?, ?)',
            [title, description, price, available_slots]
        );

        // Get the created tour
        const [newTour] = await pool.execute(
            'SELECT * FROM tours WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: 'Tour created successfully',
            data: {
                tour: newTour[0]
            }
        });
    } catch (error) {
        console.error('Create tour error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create tour',
            error: error.message
        });
    }
};

// Update tour (admin only)
const updateTour = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { id } = req.params;
        const { title, description, price, available_slots } = req.body;

        // Check if tour exists
        const [existingTours] = await pool.execute(
            'SELECT id FROM tours WHERE id = ?',
            [id]
        );

        if (existingTours.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tour not found'
            });
        }

        // Update tour
        await pool.execute(
            'UPDATE tours SET title = ?, description = ?, price = ?, available_slots = ? WHERE id = ?',
            [title, description, price, available_slots, id]
        );

        // Get updated tour
        const [updatedTour] = await pool.execute(
            'SELECT * FROM tours WHERE id = ?',
            [id]
        );

        res.json({
            success: true,
            message: 'Tour updated successfully',
            data: {
                tour: updatedTour[0]
            }
        });
    } catch (error) {
        console.error('Update tour error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update tour',
            error: error.message
        });
    }
};

// Delete tour (admin only)
const deleteTour = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if tour exists
        const [existingTours] = await pool.execute(
            'SELECT id FROM tours WHERE id = ?',
            [id]
        );

        if (existingTours.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tour not found'
            });
        }

        // Check if tour has bookings
        const [bookings] = await pool.execute(
            'SELECT COUNT(*) as count FROM bookings WHERE tour_id = ?',
            [id]
        );

        if (bookings[0].count > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete tour with existing bookings'
            });
        }

        // Delete tour
        await pool.execute('DELETE FROM tours WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Tour deleted successfully'
        });
    } catch (error) {
        console.error('Delete tour error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete tour',
            error: error.message
        });
    }
};

module.exports = {
    getAllTours,
    getTourById,
    createTour,
    updateTour,
    deleteTour
};
