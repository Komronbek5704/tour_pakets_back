const { pool } = require('../config/db');
const { validationResult } = require('express-validator');
const paymentService = require('../services/paymentService');
const emailService = require('../services/emailService');
const ticketService = require('../services/ticketService');

class PaymentController {
    // Process payment
    async processPayment(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation errors',
                    errors: errors.array()
                });
            }

            const { bookingId, provider, method, amount } = req.body;

            // Get booking details
            const [bookings] = await pool.execute(
                'SELECT b.*, u.name as user_name, u.email as user_email, u.phone as user_phone, t.title as tour_title, t.price as tour_price FROM bookings b JOIN users u ON b.user_id = u.id JOIN tours t ON b.tour_id = t.id WHERE b.id = ?',
                [bookingId]
            );

            if (bookings.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = bookings[0];

            // Validate booking status
            if (booking.status === 'cancelled') {
                return res.status(400).json({
                    success: false,
                    message: 'Cannot process payment for cancelled booking'
                });
            }

            if (booking.payment_status === 'paid') {
                return res.status(400).json({
                    success: false,
                    message: 'Payment already processed for this booking'
                });
            }

            // Validate amount
            const expectedAmount = booking.tour_price;
            if (amount !== expectedAmount) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid amount. Expected: $${expectedAmount}, Provided: $${amount}`
                });
            }

            // Process payment
            const paymentData = {
                provider: provider || 'demo',
                bookingId: bookingId,
                amount: amount,
                method: method || 'online'
            };

            const paymentResult = await paymentService.processPayment(paymentData);

            if (paymentResult.success) {
                // Update booking with payment information
                await pool.execute(
                    'UPDATE bookings SET payment_status = ?, payment_method = ?, payment_id = ?, paid_at = ?, status = ? WHERE id = ?',
                    ['paid', paymentResult.method, paymentResult.paymentId, paymentResult.paidAt, 'confirmed', bookingId]
                );

                // Send payment confirmation email
                try {
                    await emailService.sendPaymentConfirmation(booking);
                } catch (emailError) {
                    console.error('Failed to send payment confirmation email:', emailError);
                    // Don't fail the payment if email fails
                }

                // Generate and send e-ticket
                try {
                    const pdfBuffer = await ticketService.generateTicketPDF(booking);
                    await emailService.sendBookingConfirmation(booking, pdfBuffer);
                } catch (ticketError) {
                    console.error('Failed to generate/send e-ticket:', ticketError);
                    // Don't fail the payment if ticket generation fails
                }

                res.json({
                    success: true,
                    message: 'Payment processed successfully',
                    data: {
                        payment: paymentResult,
                        booking: {
                            id: booking.id,
                            status: 'confirmed',
                            payment_status: 'paid',
                            paid_at: paymentResult.paidAt
                        }
                    }
                });
            } else {
                // Update booking payment status to failed
                await pool.execute(
                    'UPDATE bookings SET payment_status = ? WHERE id = ?',
                    ['failed', bookingId]
                );

                res.status(400).json({
                    success: false,
                    message: 'Payment processing failed',
                    error: paymentResult.error || 'Unknown payment error'
                });
            }

        } catch (error) {
            console.error('Process payment error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to process payment',
                error: error.message
            });
        }
    }

    // Get payment status
    async getPaymentStatus(req, res) {
        try {
            const { bookingId } = req.params;

            const [bookings] = await pool.execute(
                'SELECT payment_status, payment_method, payment_id, paid_at FROM bookings WHERE id = ?',
                [bookingId]
            );

            if (bookings.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = bookings[0];

            res.json({
                success: true,
                data: {
                    booking_id: bookingId,
                    payment_status: booking.payment_status,
                    payment_method: booking.payment_method,
                    payment_id: booking.payment_id,
                    paid_at: booking.paid_at
                }
            });

        } catch (error) {
            console.error('Get payment status error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get payment status',
                error: error.message
            });
        }
    }

    // Get available payment methods
    async getPaymentMethods(req, res) {
        try {
            const methods = paymentService.getAvailablePaymentMethods();

            res.json({
                success: true,
                data: {
                    payment_methods: methods
                }
            });

        } catch (error) {
            console.error('Get payment methods error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get payment methods',
                error: error.message
            });
        }
    }

    // Calculate payment fees
    async calculateFees(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation errors',
                    errors: errors.array()
                });
            }

            const { amount, provider } = req.body;

            const fees = paymentService.calculatePaymentFees(amount, provider);

            res.json({
                success: true,
                data: {
                    fees
                }
            });

        } catch (error) {
            console.error('Calculate fees error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to calculate fees',
                error: error.message
            });
        }
    }

    // Refund payment
    async refundPayment(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation errors',
                    errors: errors.array()
                });
            }

            const { bookingId, amount } = req.body;

            // Get booking details
            const [bookings] = await pool.execute(
                'SELECT * FROM bookings WHERE id = ?',
                [bookingId]
            );

            if (bookings.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = bookings[0];

            // Validate booking status
            if (booking.payment_status !== 'paid') {
                return res.status(400).json({
                    success: false,
                    message: 'Cannot refund unpaid booking'
                });
            }

            if (booking.payment_id) {
                // Process refund through payment provider
                try {
                    const refundResult = await paymentService.refundPayment(booking.payment_id, amount);

                    if (refundResult.success) {
                        // Update booking status
                        await pool.execute(
                            'UPDATE bookings SET payment_status = ?, status = ? WHERE id = ?',
                            ['refunded', 'cancelled', bookingId]
                        );

                        // Send refund confirmation email
                        try {
                            await emailService.sendBookingCancellation(booking);
                        } catch (emailError) {
                            console.error('Failed to send refund email:', emailError);
                        }

                        res.json({
                            success: true,
                            message: 'Refund processed successfully',
                            data: {
                                refund: refundResult,
                                booking: {
                                    id: bookingId,
                                    status: 'cancelled',
                                    payment_status: 'refunded'
                                }
                            }
                        });
                    } else {
                        res.status(400).json({
                            success: false,
                            message: 'Refund processing failed',
                            error: refundResult.error
                        });
                    }
                } catch (refundError) {
                    console.error('Refund processing error:', refundError);
                    res.status(500).json({
                        success: false,
                        message: 'Failed to process refund',
                        error: refundError.message
                    });
                }
            } else {
                // Manual refund (no payment provider)
                await pool.execute(
                    'UPDATE bookings SET payment_status = ?, status = ? WHERE id = ?',
                    ['refunded', 'cancelled', bookingId]
                );

                res.json({
                    success: true,
                    message: 'Manual refund processed successfully',
                    data: {
                        booking: {
                            id: bookingId,
                            status: 'cancelled',
                            payment_status: 'refunded'
                        }
                    }
                });
            }

        } catch (error) {
            console.error('Refund payment error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to process refund',
                error: error.message
            });
        }
    }
}

module.exports = new PaymentController();
