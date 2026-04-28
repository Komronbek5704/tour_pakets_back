const { pool } = require('../config/db');
const { validationResult } = require('express-validator');

// Get all bookings (admin) or user bookings (user)
const getAllBookings = async (req, res) => {
    try {
        let query;
        let params;

        if (req.user.role === 'admin') {
            // Admin can see all bookings
            query = `
                SELECT b.*, u.name as user_name, u.username, t.title as tour_title, t.price
                FROM bookings b
                JOIN users u ON b.user_id = u.id
                JOIN tours t ON b.tour_id = t.id
                ORDER BY b.created_at DESC
            `;
        } else {
            // Users can only see their own bookings
            query = `
                SELECT b.*, t.title as tour_title, t.price
                FROM bookings b
                JOIN tours t ON b.tour_id = t.id
                WHERE b.user_id = ?
                ORDER BY b.created_at DESC
            `;
            params = [req.user.id];
        }

        const [bookings] = await pool.execute(query, params);

        res.json({
            success: true,
            data: {
                bookings
            }
        });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get bookings',
            error: error.message
        });
    }
};

// Get booking by ID
const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;
        let query;
        let params;

        if (req.user.role === 'admin') {
            // Admin can see any booking
            query = `
                SELECT b.*, u.name as user_name, u.username, t.title as tour_title, t.price
                FROM bookings b
                JOIN users u ON b.user_id = u.id
                JOIN tours t ON b.tour_id = t.id
                WHERE b.id = ?
            `;
            params = [id];
        } else {
            // Users can only see their own bookings
            query = `
                SELECT b.*, t.title as tour_title, t.price
                FROM bookings b
                JOIN tours t ON b.tour_id = t.id
                WHERE b.id = ? AND b.user_id = ?
            `;
            params = [id, req.user.id];
        }

        const [bookings] = await pool.execute(query, params);

        if (bookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.json({
            success: true,
            data: {
                booking: bookings[0]
            }
        });
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get booking',
            error: error.message
        });
    }
};

// Create new booking
const createBooking = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { tour_id, booking_date } = req.body;
        const user_id = req.user.id;

        // Check if tour exists and has available slots
        const [tours] = await pool.execute(
            'SELECT id, title, available_slots FROM tours WHERE id = ?',
            [tour_id]
        );

        if (tours.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tour not found'
            });
        }

        const tour = tours[0];
        if (tour.available_slots <= 0) {
            return res.status(400).json({
                success: false,
                message: 'No available slots for this tour'
            });
        }

        // Check if user already has a booking for this tour
        const [existingBookings] = await pool.execute(
            'SELECT id FROM bookings WHERE user_id = ? AND tour_id = ? AND status != "cancelled"',
            [user_id, tour_id]
        );

        if (existingBookings.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'You already have a booking for this tour'
            });
        }

        // Create booking
        const [result] = await pool.execute(
            'INSERT INTO bookings (user_id, tour_id, booking_date, status) VALUES (?, ?, ?, ?)',
            [user_id, tour_id, booking_date, 'pending']
        );

        // Update available slots
        await pool.execute(
            'UPDATE tours SET available_slots = available_slots - 1 WHERE id = ?',
            [tour_id]
        );

        // Get the created booking with tour details
        const [newBooking] = await pool.execute(`
            SELECT b.*, t.title as tour_title, t.price
            FROM bookings b
            JOIN tours t ON b.tour_id = t.id
            WHERE b.id = ?
        `, [result.insertId]);

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: {
                booking: newBooking[0]
            }
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create booking',
            error: error.message
        });
    }
};

// Update booking status (admin only)
const updateBookingStatus = async (req, res) => {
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
        const { status } = req.body;

        // Check if booking exists
        const [existingBookings] = await pool.execute(
            'SELECT id, status, tour_id FROM bookings WHERE id = ?',
            [id]
        );

        if (existingBookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = existingBookings[0];
        const oldStatus = booking.status;

        // Handle slot updates based on status change
        if (oldStatus === 'cancelled' && status !== 'cancelled') {
            // Reactivate booking - decrease available slots
            await pool.execute(
                'UPDATE tours SET available_slots = available_slots - 1 WHERE id = ?',
                [booking.tour_id]
            );
        } else if (oldStatus !== 'cancelled' && status === 'cancelled') {
            // Cancel booking - increase available slots
            await pool.execute(
                'UPDATE tours SET available_slots = available_slots + 1 WHERE id = ?',
                [booking.tour_id]
            );
        }

        // Update booking status
        await pool.execute(
            'UPDATE bookings SET status = ? WHERE id = ?',
            [status, id]
        );

        // Get updated booking with details
        const [updatedBooking] = await pool.execute(`
            SELECT b.*, u.name as user_name, u.username, t.title as tour_title, t.price
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            JOIN tours t ON b.tour_id = t.id
            WHERE b.id = ?
        `, [id]);

        res.json({
            success: true,
            message: 'Booking status updated successfully',
            data: {
                booking: updatedBooking[0]
            }
        });
    } catch (error) {
        console.error('Update booking status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update booking status',
            error: error.message
        });
    }
};

// Delete booking
const deleteBooking = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if booking exists
        const [existingBookings] = await pool.execute(
            'SELECT id, status, tour_id, user_id FROM bookings WHERE id = ?',
            [id]
        );

        if (existingBookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = existingBookings[0];

        // Check permissions
        if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own bookings'
            });
        }

        // If booking is not cancelled, restore the available slot
        if (booking.status !== 'cancelled') {
            await pool.execute(
                'UPDATE tours SET available_slots = available_slots + 1 WHERE id = ?',
                [booking.tour_id]
            );
        }

        // Delete booking
        await pool.execute('DELETE FROM bookings WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Booking deleted successfully'
        });
    } catch (error) {
        console.error('Delete booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete booking',
            error: error.message
        });
    }
};

// Get booking statistics (admin only)
const getBookingStats = async (req, res) => {
    try {
        const [totalBookings] = await pool.execute('SELECT COUNT(*) as count FROM bookings');
        const [pendingBookings] = await pool.execute("SELECT COUNT(*) as count FROM bookings WHERE status = 'pending'");
        const [confirmedBookings] = await pool.execute("SELECT COUNT(*) as count FROM bookings WHERE status = 'confirmed'");
        const [cancelledBookings] = await pool.execute("SELECT COUNT(*) as count FROM bookings WHERE status = 'cancelled'");
        const [recentBookings] = await pool.execute(
            'SELECT COUNT(*) as count FROM bookings WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
        );

        // Calculate total revenue
        const [revenue] = await pool.execute(`
            SELECT SUM(t.price) as total_revenue
            FROM bookings b
            JOIN tours t ON b.tour_id = t.id
            WHERE b.status = 'confirmed'
        `);

        res.json({
            success: true,
            data: {
                stats: {
                    total: totalBookings[0].count,
                    pending: pendingBookings[0].count,
                    confirmed: confirmedBookings[0].count,
                    cancelled: cancelledBookings[0].count,
                    recent: recentBookings[0].count,
                    revenue: revenue[0].total_revenue || 0
                }
            }
        });
    } catch (error) {
        console.error('Get booking stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get booking statistics',
            error: error.message
        });
    }
};

module.exports = {
    getAllBookings,
    getBookingById,
    createBooking,
    updateBookingStatus,
    deleteBooking,
    getBookingStats
};
