const nodemailer = require('nodemailer');
const moment = require('moment');
const fs = require('fs');
const path = require('path');

class EmailService {
    constructor() {
        this.transporter = null;
        this.initializeTransporter();
    }

    // Initialize email transporter
    initializeTransporter() {
        try {
            this.transporter = nodemailer.createTransporter({
                host: process.env.EMAIL_HOST || 'smtp.gmail.com',
                port: parseInt(process.env.EMAIL_PORT) || 587,
                secure: false, // true for 465, false for other ports
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            // Verify connection
            this.transporter.verify((error, success) => {
                if (error) {
                    console.error('❌ Email transporter verification failed:', error);
                } else {
                    console.log('✅ Email transporter is ready');
                }
            });
        } catch (error) {
            console.error('❌ Failed to initialize email transporter:', error);
        }
    }

    // Send booking confirmation email
    async sendBookingConfirmation(booking, pdfBuffer = null) {
        if (!this.transporter) {
            throw new Error('Email transporter not initialized');
        }

        const userEmail = booking.user_email;
        const userName = booking.user_name;
        const tourTitle = booking.tour_title;
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;

        const htmlContent = this.generateBookingConfirmationHTML(booking);
        const textContent = this.generateBookingConfirmationText(booking);

        const mailOptions = {
            from: process.env.EMAIL_FROM || 'TourVoyage <noreply@tourvoyage.uz>',
            to: userEmail,
            subject: `Booking Confirmation - ${tourTitle} - ${bookingId}`,
            text: textContent,
            html: htmlContent
        };

        // Add PDF attachment if provided
        if (pdfBuffer) {
            mailOptions.attachments = [
                {
                    filename: `ticket_${bookingId}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                }
            ];
        }

        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('✅ Booking confirmation email sent:', info.messageId);
            return {
                success: true,
                messageId: info.messageId,
                response: info.response
            };
        } catch (error) {
            console.error('❌ Failed to send booking confirmation email:', error);
            throw new Error(`Failed to send email: ${error.message}`);
        }
    }

    // Send payment confirmation email
    async sendPaymentConfirmation(booking) {
        if (!this.transporter) {
            throw new Error('Email transporter not initialized');
        }

        const userEmail = booking.user_email;
        const userName = booking.user_name;
        const tourTitle = booking.tour_title;
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;

        const htmlContent = this.generatePaymentConfirmationHTML(booking);
        const textContent = this.generatePaymentConfirmationText(booking);

        const mailOptions = {
            from: process.env.EMAIL_FROM || 'TourVoyage <noreply@tourvoyage.uz>',
            to: userEmail,
            subject: `Payment Confirmation - ${tourTitle} - ${bookingId}`,
            text: textContent,
            html: htmlContent
        };

        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('✅ Payment confirmation email sent:', info.messageId);
            return {
                success: true,
                messageId: info.messageId,
                response: info.response
            };
        } catch (error) {
            console.error('❌ Failed to send payment confirmation email:', error);
            throw new Error(`Failed to send email: ${error.message}`);
        }
    }

    // Send booking cancellation email
    async sendBookingCancellation(booking) {
        if (!this.transporter) {
            throw new Error('Email transporter not initialized');
        }

        const userEmail = booking.user_email;
        const userName = booking.user_name;
        const tourTitle = booking.tour_title;
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;

        const htmlContent = this.generateBookingCancellationHTML(booking);
        const textContent = this.generateBookingCancellationText(booking);

        const mailOptions = {
            from: process.env.EMAIL_FROM || 'TourVoyage <noreply@tourvoyage.uz>',
            to: userEmail,
            subject: `Booking Cancelled - ${tourTitle} - ${bookingId}`,
            text: textContent,
            html: htmlContent
        };

        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('✅ Booking cancellation email sent:', info.messageId);
            return {
                success: true,
                messageId: info.messageId,
                response: info.response
            };
        } catch (error) {
            console.error('❌ Failed to send booking cancellation email:', error);
            throw new Error(`Failed to send email: ${error.message}`);
        }
    }

    // Generate HTML content for booking confirmation
    generateBookingConfirmationHTML(booking) {
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;
        const bookingDate = moment(booking.created_at).format('DD MMMM YYYY');
        const travelDate = moment(booking.booking_date).format('DD MMMM YYYY');
        const price = booking.tour_price || 0;

        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Booking Confirmation - TourVoyage</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4A90E2; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .booking-info { background: white; padding: 20px; margin: 20px 0; border-radius: 5px; }
        .info-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 5px 0; border-bottom: 1px solid #eee; }
        .info-label { font-weight: bold; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        .btn { display: inline-block; padding: 10px 20px; background: #4A90E2; color: white; text-decoration: none; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🌍 TourVoyage</h1>
            <h2>Booking Confirmation</h2>
        </div>
        
        <div class="content">
            <h3>Dear ${booking.user_name || 'Valued Customer'},</h3>
            <p>Thank you for booking with TourVoyage! Your booking has been confirmed and we're excited to help you create amazing memories.</p>
            
            <div class="booking-info">
                <h4>Booking Details</h4>
                <div class="info-row">
                    <span class="info-label">Booking ID:</span>
                    <span>${bookingId}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Tour:</span>
                    <span>${booking.tour_title || 'N/A'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Travel Date:</span>
                    <span>${travelDate}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Booking Date:</span>
                    <span>${bookingDate}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Total Amount:</span>
                    <span>$${price}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Status:</span>
                    <span style="color: #28a745; font-weight: bold;">${booking.status.toUpperCase()}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Payment Status:</span>
                    <span style="color: #ffc107; font-weight: bold;">${(booking.payment_status || 'pending').toUpperCase()}</span>
                </div>
            </div>
            
            <div style="text-align: center; margin: 20px 0;">
                <p><strong>Next Steps:</strong></p>
                <p>1. Complete your payment to secure your booking</p>
                <p>2. You will receive your e-ticket via email once payment is confirmed</p>
                <p>3. Contact us if you need any assistance</p>
            </div>
            
            <div style="text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:8000'}" class="btn">View Your Booking</a>
            </div>
        </div>
        
        <div class="footer">
            <p>© ${moment().year()} TourVoyage. All rights reserved.</p>
            <p>Contact us: qudratovkomron2004@gmail.com | +998 50 503 57 04</p>
        </div>
    </div>
</body>
</html>`;
    }

    // Generate text content for booking confirmation
    generateBookingConfirmationText(booking) {
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;
        const bookingDate = moment(booking.created_at).format('DD MMMM YYYY');
        const travelDate = moment(booking.booking_date).format('DD MMMM YYYY');
        const price = booking.tour_price || 0;

        return `
TOURVOYAGE - BOOKING CONFIRMATION

Dear ${booking.user_name || 'Valued Customer'},

Thank you for booking with TourVoyage! Your booking has been confirmed.

BOOKING DETAILS:
================
Booking ID: ${bookingId}
Tour: ${booking.tour_title || 'N/A'}
Travel Date: ${travelDate}
Booking Date: ${bookingDate}
Total Amount: $${price}
Status: ${booking.status.toUpperCase()}
Payment Status: ${(booking.payment_status || 'pending').toUpperCase()}

NEXT STEPS:
===========
1. Complete your payment to secure your booking
2. You will receive your e-ticket via email once payment is confirmed
3. Contact us if you need any assistance

For more information, visit: ${process.env.FRONTEND_URL || 'http://localhost:8000'}

Thank you for choosing TourVoyage!

Contact us:
Email: qudratovkomron2004@gmail.com
Phone: +998 50 503 57 04

© ${moment().year()} TourVoyage. All rights reserved.
`;
    }

    // Generate HTML content for payment confirmation
    generatePaymentConfirmationHTML(booking) {
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;
        const paidDate = moment(booking.paid_at).format('DD MMMM YYYY HH:mm');
        const price = booking.tour_price || 0;

        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Payment Confirmation - TourVoyage</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .payment-info { background: white; padding: 20px; margin: 20px 0; border-radius: 5px; }
        .info-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 5px 0; border-bottom: 1px solid #eee; }
        .info-label { font-weight: bold; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        .success-message { background: #d4edda; color: #155724; padding: 15px; border-radius: 5px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>💳 Payment Confirmed!</h1>
            <h2>TourVoyage</h2>
        </div>
        
        <div class="content">
            <div class="success-message">
                <h3>🎉 Congratulations!</h3>
                <p>Your payment has been successfully processed and your booking is now confirmed!</p>
            </div>
            
            <h3>Dear ${booking.user_name || 'Valued Customer'},</h3>
            <p>Thank you for your payment. Your booking is now fully confirmed and we're preparing your e-ticket.</p>
            
            <div class="payment-info">
                <h4>Payment Details</h4>
                <div class="info-row">
                    <span class="info-label">Booking ID:</span>
                    <span>${bookingId}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Tour:</span>
                    <span>${booking.tour_title || 'N/A'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Amount Paid:</span>
                    <span>$${price}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Payment Method:</span>
                    <span>${booking.payment_method || 'N/A'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Payment Date:</span>
                    <span>${paidDate}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Transaction ID:</span>
                    <span>${booking.payment_id || 'N/A'}</span>
                </div>
            </div>
            
            <div style="text-align: center; margin: 20px 0;">
                <p><strong>What's Next?</strong></p>
                <p>📧 Your e-ticket will be sent to this email address shortly</p>
                <p>📱 Download our mobile app for easy access to your tickets</p>
                <p>📞 Contact us if you need any assistance</p>
            </div>
        </div>
        
        <div class="footer">
            <p>© ${moment().year()} TourVoyage. All rights reserved.</p>
            <p>Contact us: qudratovkomron2004@gmail.com | +998 50 503 57 04</p>
        </div>
    </div>
</body>
</html>`;
    }

    // Generate text content for payment confirmation
    generatePaymentConfirmationText(booking) {
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;
        const paidDate = moment(booking.paid_at).format('DD MMMM YYYY HH:mm');
        const price = booking.tour_price || 0;

        return `
TOURVOYAGE - PAYMENT CONFIRMATION

Dear ${booking.user_name || 'Valued Customer'},

🎉 Congratulations! Your payment has been successfully processed and your booking is now confirmed!

PAYMENT DETAILS:
================
Booking ID: ${bookingId}
Tour: ${booking.tour_title || 'N/A'}
Amount Paid: $${price}
Payment Method: ${booking.payment_method || 'N/A'}
Payment Date: ${paidDate}
Transaction ID: ${booking.payment_id || 'N/A'}

WHAT'S NEXT?
===========
📧 Your e-ticket will be sent to this email address shortly
📱 Download our mobile app for easy access to your tickets
📞 Contact us if you need any assistance

Thank you for choosing TourVoyage!

Contact us:
Email: qudratovkomron2004@gmail.com
Phone: +998 50 503 57 04

© ${moment().year()} TourVoyage. All rights reserved.
`;
    }

    // Generate HTML content for booking cancellation
    generateBookingCancellationHTML(booking) {
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;
        const tourTitle = booking.tour_title || 'N/A';

        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Booking Cancelled - TourVoyage</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .cancel-info { background: white; padding: 20px; margin: 20px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>❌ Booking Cancelled</h1>
            <h2>TourVoyage</h2>
        </div>
        
        <div class="content">
            <h3>Dear ${booking.user_name || 'Valued Customer'},</h3>
            <p>Your booking has been cancelled as requested. We're sorry to see you go and hope to serve you again in the future.</p>
            
            <div class="cancel-info">
                <h4>Cancelled Booking Details</h4>
                <p><strong>Booking ID:</strong> ${bookingId}</p>
                <p><strong>Tour:</strong> ${tourTitle}</p>
                <p><strong>Cancelled Date:</strong> ${moment().format('DD MMMM YYYY')}</p>
            </div>
            
            <p>If you have any questions or need assistance with future bookings, please don't hesitate to contact us.</p>
        </div>
        
        <div class="footer">
            <p>© ${moment().year()} TourVoyage. All rights reserved.</p>
            <p>Contact us: qudratovkomron2004@gmail.com | +998 50 503 57 04</p>
        </div>
    </div>
</body>
</html>`;
    }

    // Generate text content for booking cancellation
    generateBookingCancellationText(booking) {
        const bookingId = `TV-${booking.id.toString().padStart(6, '0')}`;
        const tourTitle = booking.tour_title || 'N/A';

        return `
TOURVOYAGE - BOOKING CANCELLED

Dear ${booking.user_name || 'Valued Customer'},

Your booking has been cancelled as requested. We're sorry to see you go and hope to serve you again in the future.

CANCELLED BOOKING DETAILS:
==========================
Booking ID: ${bookingId}
Tour: ${tourTitle}
Cancelled Date: ${moment().format('DD MMMM YYYY')}

If you have any questions or need assistance with future bookings, please don't hesitate to contact us.

Thank you for considering TourVoyage!

Contact us:
Email: qudratovkomron2004@gmail.com
Phone: +998 50 503 57 04

© ${moment().year()} TourVoyage. All rights reserved.
`;
    }
}

module.exports = new EmailService();
