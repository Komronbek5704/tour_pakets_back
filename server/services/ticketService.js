const PDFDocument = require('pdfkit');
const moment = require('moment');

class TicketService {
    constructor() {
        this.fontSize = {
            title: 24,
            subtitle: 18,
            normal: 12,
            small: 10
        };
    }

    // Generate PDF ticket for a booking
    async generateTicketPDF(booking) {
        return new Promise((resolve, reject) => {
            try {
                // Create a new PDF document
                const doc = new PDFDocument({
                    size: 'A4',
                    margins: {
                        top: 50,
                        bottom: 50,
                        left: 50,
                        right: 50
                    }
                });

                // Buffer to store PDF data
                const buffers = [];
                doc.on('data', buffers.push.bind(buffers));
                doc.on('end', () => {
                    const pdfData = Buffer.concat(buffers);
                    resolve(pdfData);
                });

                // Generate ticket content
                this.generateTicketContent(doc, booking);
                
                // Finalize the PDF
                doc.end();

            } catch (error) {
                reject(error);
            }
        });
    }

    // Generate ticket content
    generateTicketContent(doc, booking) {
        const { width, height } = doc.page;
        
        // Header with TourVoyage branding
        this.addHeader(doc, width);
        
        // Ticket title
        doc.fontSize(this.fontSize.title)
           .font('Helvetica-Bold')
           .text('E-TICKET', 50, 120, { align: 'center' });
        
        // Booking information section
        this.addBookingInfo(doc, booking);
        
        // User information section
        this.addUserInfo(doc, booking);
        
        // Tour information section
        this.addTourInfo(doc, booking);
        
        // Payment information section
        this.addPaymentInfo(doc, booking);
        
        // Footer with terms and conditions
        this.addFooter(doc, width, height);
    }

    // Add header with logo and company info
    addHeader(doc, width) {
        // Company name and tagline
        doc.fontSize(this.fontSize.subtitle)
           .font('Helvetica-Bold')
           .text('TourVoyage', 50, 50, { align: 'center' });
        
        doc.fontSize(this.fontSize.normal)
           .font('Helvetica')
           .text('Your Gateway to Amazing Journeys', 50, 75, { align: 'center' });
        
        // Add a decorative line
        doc.moveTo(50, 95)
           .lineTo(width - 50, 95)
           .lineWidth(2)
           .stroke('#4A90E2');
    }

    // Add booking information
    addBookingInfo(doc, booking) {
        const startY = 160;
        
        doc.fontSize(this.fontSize.subtitle)
           .font('Helvetica-Bold')
           .text('Booking Information', 50, startY);
        
        // Add a line under the section title
        doc.moveTo(50, startY + 20)
           .lineTo(250, startY + 20)
           .lineWidth(1)
           .stroke('#666');
        
        const bookingDetails = [
            { label: 'Booking ID:', value: `TV-${booking.id.toString().padStart(6, '0')}` },
            { label: 'Booking Date:', value: moment(booking.created_at).format('DD MMMM YYYY') },
            { label: 'Travel Date:', value: moment(booking.booking_date).format('DD MMMM YYYY') },
            { label: 'Status:', value: booking.status.toUpperCase() }
        ];
        
        let currentY = startY + 35;
        bookingDetails.forEach(detail => {
            doc.fontSize(this.fontSize.normal)
               .font('Helvetica-Bold')
               .text(detail.label, 50, currentY);
            
            doc.fontSize(this.fontSize.normal)
               .font('Helvetica')
               .text(detail.value, 150, currentY);
            
            currentY += 20;
        });
    }

    // Add user information
    addUserInfo(doc, booking) {
        const startY = 280;
        
        doc.fontSize(this.fontSize.subtitle)
           .font('Helvetica-Bold')
           .text('Passenger Information', 300, startY);
        
        // Add a line under the section title
        doc.moveTo(300, startY + 20)
           .lineTo(500, startY + 20)
           .lineWidth(1)
           .stroke('#666');
        
        const userDetails = [
            { label: 'Name:', value: booking.user_name || 'N/A' },
            { label: 'Phone:', value: booking.user_phone || 'N/A' },
            { label: 'Email:', value: booking.user_email || 'N/A' }
        ];
        
        let currentY = startY + 35;
        userDetails.forEach(detail => {
            doc.fontSize(this.fontSize.normal)
               .font('Helvetica-Bold')
               .text(detail.label, 300, currentY);
            
            doc.fontSize(this.fontSize.normal)
               .font('Helvetica')
               .text(detail.value, 400, currentY);
            
            currentY += 20;
        });
    }

    // Add tour information
    addTourInfo(doc, booking) {
        const startY = 380;
        
        doc.fontSize(this.fontSize.subtitle)
           .font('Helvetica-Bold')
           .text('Tour Details', 50, startY);
        
        // Add a line under the section title
        doc.moveTo(50, startY + 20)
           .lineTo(250, startY + 20)
           .lineWidth(1)
           .stroke('#666');
        
        // Tour name
        doc.fontSize(this.fontSize.normal)
           .font('Helvetica-Bold')
           .text('Tour:', 50, startY + 35);
        
        doc.fontSize(this.fontSize.normal)
           .font('Helvetica')
           .text(booking.tour_title || 'N/A', 100, startY + 35, { width: 400 });
        
        // Tour description (truncated)
        if (booking.tour_description) {
            doc.fontSize(this.fontSize.small)
               .font('Helvetica')
               .text(booking.tour_description.substring(0, 150) + '...', 
                    50, startY + 55, { width: 400 });
        }
        
        // Price
        doc.fontSize(this.fontSize.normal)
           .font('Helvetica-Bold')
           .text('Price:', 50, startY + 90);
        
        doc.fontSize(this.fontSize.normal)
           .font('Helvetica')
           .text(`$${booking.tour_price || 0}`, 100, startY + 90);
    }

    // Add payment information
    addPaymentInfo(doc, booking) {
        const startY = 500;
        
        doc.fontSize(this.fontSize.subtitle)
           .font('Helvetica-Bold')
           .text('Payment Information', 300, startY);
        
        // Add a line under the section title
        doc.moveTo(300, startY + 20)
           .lineTo(500, startY + 20)
           .lineWidth(1)
           .stroke('#666');
        
        const paymentDetails = [
            { label: 'Payment Status:', value: (booking.payment_status || 'pending').toUpperCase() },
            { label: 'Payment Method:', value: booking.payment_method || 'N/A' },
            { label: 'Paid Amount:', value: `$${booking.tour_price || 0}` }
        ];
        
        if (booking.paid_at) {
            paymentDetails.push({ 
                label: 'Paid Date:', 
                value: moment(booking.paid_at).format('DD MMMM YYYY HH:mm') 
            });
        }
        
        let currentY = startY + 35;
        paymentDetails.forEach(detail => {
            doc.fontSize(this.fontSize.normal)
               .font('Helvetica-Bold')
               .text(detail.label, 300, currentY);
            
            doc.fontSize(this.fontSize.normal)
               .font('Helvetica')
               .text(detail.value, 420, currentY);
            
            currentY += 20;
        });
    }

    // Add footer with terms and conditions
    addFooter(doc, width, height) {
        const footerY = height - 100;
        
        // Add a line above footer
        doc.moveTo(50, footerY)
           .lineTo(width - 50, footerY)
           .lineWidth(1)
           .stroke('#666');
        
        // Footer text
        doc.fontSize(this.fontSize.small)
           .font('Helvetica')
           .text('This is an electronic ticket. Please keep it safe and present it at the check-in counter.', 
                50, footerY + 10, { align: 'center' });
        
        doc.fontSize(this.fontSize.small)
           .font('Helvetica')
           .text('For any inquiries, contact us at: qudratovkomron2004@gmail.com | +998 50 503 57 04', 
                50, footerY + 25, { align: 'center' });
        
        // Copyright
        doc.fontSize(this.fontSize.small)
           .font('Helvetica')
           .text(`© ${moment().year()} TourVoyage. All rights reserved.`, 
                50, footerY + 40, { align: 'center' });
    }

    // Generate ticket filename
    generateTicketFilename(booking) {
        const tourName = (booking.tour_title || 'tour').replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
        const userName = (booking.user_name || 'user').replace(/[^a-zA-Z0-9]/g, '_').substring(0, 15);
        const bookingId = booking.id.toString().padStart(6, '0');
        const date = moment().format('YYYY-MM-DD');
        
        return `ticket_${tourName}_${userName}_${bookingId}_${date}.pdf`;
    }

    // Validate booking for ticket generation
    validateBookingForTicket(booking) {
        if (!booking) {
            throw new Error('Booking not found');
        }
        
        if (booking.status === 'cancelled') {
            throw new Error('Cannot generate ticket for cancelled booking');
        }
        
        if (booking.payment_status === 'pending') {
            throw new Error('Payment is required to generate ticket');
        }
        
        return true;
    }
}

module.exports = new TicketService();
