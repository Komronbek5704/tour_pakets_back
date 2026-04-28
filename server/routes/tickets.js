const express = require('express');
const { authenticateToken, requireUserOrAdmin } = require('../middleware/auth');
const ticketController = require('../controllers/ticketController');

const router = express.Router();

// Ticket routes
router.get('/download/:id', authenticateToken, requireUserOrAdmin, ticketController.generateTicket);
router.get('/info/:id', authenticateToken, requireUserOrAdmin, ticketController.getTicketInfo);
router.post('/resend/:id', authenticateToken, requireUserOrAdmin, ticketController.resendTicket);
router.get('/my-tickets', authenticateToken, requireUserOrAdmin, ticketController.getUserTickets);

module.exports = router;
