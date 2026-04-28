const { pool } = require('../config/db');
const ticketService = require('../services/ticketService');

class TicketController {
    // Generate and download PDF ticket
    async generateTicket(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;
            const userRole = req.user.role;

            // Get booking details with user and tour information
            let query;
            let params;

            if (userRole === 'admin') {
                // Admin can access any booking
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email, u.phone as user_phone,
                           t.title as tour_title, t.description as tour_description, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.id = ?
                `;
                params = [id];
            } else {
                // Users can only access their own bookings
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email, u.phone as user_phone,
                           t.title as tour_title, t.description as tour_description, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.id = ? AND b.user_id = ?
                `;
                params = [id, userId];
            }

            const [bookings] = await pool.execute(query, params);

            if (bookings.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = bookings[0];

            // Validate booking for ticket generation
            ticketService.validateBookingForTicket(booking);

            // Generate PDF ticket
            const pdfBuffer = await ticketService.generateTicketPDF(booking);

            // Generate filename
            const filename = ticketService.generateTicketFilename(booking);

            // Set response headers
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.setHeader('Content-Length', pdfBuffer.length);

            // Send PDF
            res.send(pdfBuffer);

        } catch (error) {
            console.error('Generate ticket error:', error);
            
            if (error.message.includes('not found')) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.message.includes('cancelled') || error.message.includes('required')) {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: 'Failed to generate ticket',
                error: error.message
            });
        }
    }

    // Get ticket information (without PDF)
    async getTicketInfo(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;
            const userRole = req.user.role;

            // Get booking details
            let query;
            let params;

            if (userRole === 'admin') {
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email, u.phone as user_phone,
                           t.title as tour_title, t.description as tour_description, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.id = ?
                `;
                params = [id];
            } else {
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email, u.phone as user_phone,
                           t.title as tour_title, t.description as tour_description, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.id = ? AND b.user_id = ?
                `;
                params = [id, userId];
            }

            const [bookings] = await pool.execute(query, params);

            if (bookings.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = bookings[0];

            // Check if ticket can be generated
            const canGenerate = booking.status !== 'cancelled' && booking.payment_status === 'paid';

            res.json({
                success: true,
                data: {
                    booking: {
                        id: booking.id,
                        booking_id: `TV-${booking.id.toString().padStart(6, '0')}`,
                        user_name: booking.user_name,
                        user_email: booking.user_email,
                        user_phone: booking.user_phone,
                        tour_title: booking.tour_title,
                        tour_price: booking.tour_price,
                        booking_date: booking.booking_date,
                        status: booking.status,
                        payment_status: booking.payment_status,
                        payment_method: booking.payment_method,
                        paid_at: booking.paid_at,
                        created_at: booking.created_at
                    },
                    can_generate_ticket: canGenerate,
                    ticket_filename: canGenerate ? ticketService.generateTicketFilename(booking) : null
                }
            });

        } catch (error) {
            console.error('Get ticket info error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get ticket information',
                error: error.message
            });
        }
    }

    // Resend ticket via email
    async resendTicket(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;
            const userRole = req.user.role;

            // Get booking details
            let query;
            let params;

            if (userRole === 'admin') {
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email, u.phone as user_phone,
                           t.title as tour_title, t.description as tour_description, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.id = ?
                `;
                params = [id];
            } else {
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email, u.phone as user_phone,
                           t.title as tour_title, t.description as tour_description, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.id = ? AND b.user_id = ?
                `;
                params = [id, userId];
            }

            const [bookings] = await pool.execute(query, params);

            if (bookings.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = bookings[0];

            // Validate booking for ticket generation
            ticketService.validateBookingForTicket(booking);

            // Generate PDF ticket
            const pdfBuffer = await ticketService.generateTicketPDF(booking);

            // Import email service
            const emailService = require('../services/emailService');

            // Send ticket via email
            const emailResult = await emailService.sendBookingConfirmation(booking, pdfBuffer);

            res.json({
                success: true,
                message: 'Ticket has been resent to your email',
                data: {
                    email_sent: true,
                    email_message_id: emailResult.messageId,
                    booking_id: `TV-${booking.id.toString().padStart(6, '0')}`
                }
            });

        } catch (error) {
            console.error('Resend ticket error:', error);
            
            if (error.message.includes('not found')) {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }

            if (error.message.includes('cancelled') || error.message.includes('required')) {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: 'Failed to resend ticket',
                error: error.message
            });
        }
    }

    // Get user tickets
    async getUserTickets(req, res) {
        try {
            const userId = req.user.id;
            const userRole = req.user.role;

            let query;
            let params;

            if (userRole === 'admin') {
                // Admin can see all tickets
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email,
                           t.title as tour_title, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.payment_status = 'paid'
                    ORDER BY b.created_at DESC
                `;
                params = [];
            } else {
                // Users can see only their own tickets
                query = `
                    SELECT b.*, 
                           u.name as user_name, u.email as user_email,
                           t.title as tour_title, t.price as tour_price
                    FROM bookings b
                    JOIN users u ON b.user_id = u.id
                    JOIN tours t ON b.tour_id = t.id
                    WHERE b.user_id = ? AND b.payment_status = 'paid'
                    ORDER BY b.created_at DESC
                `;
                params = [userId];
            }

            const [tickets] = await pool.execute(query, params);

            const formattedTickets = tickets.map(ticket => ({
                id: ticket.id,
                booking_id: `TV-${ticket.id.toString().padStart(6, '0')}`,
                user_name: ticket.user_name,
                user_email: ticket.user_email,
                tour_title: ticket.tour_title,
                tour_price: ticket.tour_price,
                booking_date: ticket.booking_date,
                status: ticket.status,
                payment_status: ticket.payment_status,
                payment_method: ticket.payment_method,
                paid_at: ticket.paid_at,
                created_at: ticket.created_at,
                can_download: true
            }));

            res.json({
                success: true,
                data: {
                    tickets: formattedTickets,
                    total: formattedTickets.length
                }
            });

        } catch (error) {
            console.error('Get user tickets error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get tickets',
                error: error.message
            });
        }
    }
}

module.exports = new TicketController();
