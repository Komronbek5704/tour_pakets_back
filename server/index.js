const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const { testConnection, initializeDatabase } = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const tourRoutes = require('./routes/tours');
const bookingRoutes = require('./routes/bookings');
const paymentRoutes = require('./routes/payments');
const ticketRoutes = require('./routes/tickets');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS configuration for Railway
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        // In production, allow specific frontend domains
        const allowedOrigins = [
            process.env.FRONTEND_URL || 'http://localhost:8000',
            'http://localhost:3000',
            'http://localhost:8000',
            'https://vercel.app',
            'https://netlify.app',
            // Add your specific frontend domain here
        ];
        
        // Allow all origins in development
        if (process.env.NODE_ENV === 'development') {
            return callback(null, true);
        }
        
        if (allowedOrigins.some(allowedOrigin => origin.includes(allowedOrigin))) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

// Middleware
app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP for Railway deployment
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors(corsOptions));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Handle preflight requests
app.options('*', cors(corsOptions));

// Static files (for frontend) - only in development
if (process.env.NODE_ENV === 'development') {
    app.use(express.static('../'));
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tours', tourRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint for Railway
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'TourVoyage API is running',
        environment: process.env.NODE_ENV,
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'TourVoyage API',
        version: '1.0.0',
        environment: process.env.NODE_ENV,
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            tours: '/api/tours',
            bookings: '/api/bookings',
            payments: '/api/payments',
            tickets: '/api/tickets',
            admin: '/api/admin',
            health: '/api/health'
        },
        features: [
            'User Authentication',
            'Tour Management',
            'Booking System',
            'Payment Processing',
            'PDF Ticket Generation',
            'Email Notifications',
            'Admin Analytics Dashboard'
        ]
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl,
        method: req.method
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('❌ Error:', {
        message: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString()
    });
    
    // Handle CORS errors
    if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({
            success: false,
            message: 'CORS policy violation'
        });
    }
    
    // Handle database errors
    if (err.code === 'ECONNREFUSED') {
        return res.status(503).json({
            success: false,
            message: 'Database connection failed'
        });
    }
    
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { 
            stack: err.stack,
            details: err 
        })
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('🔄 SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🔄 SIGINT received, shutting down gracefully');
    process.exit(0);
});

// Start server
const startServer = async () => {
    try {
        console.log(`🚀 Starting TourVoyage API server...`);
        console.log(`📊 Environment: ${process.env.NODE_ENV}`);
        console.log(`🔗 Port: ${PORT}`);
        
        // Test database connection
        await testConnection();
        
        // Initialize database tables and test data
        await initializeDatabase();
        
        app.listen(PORT, () => {
            console.log(`✅ Server running successfully on port ${PORT}`);
            console.log(`🌐 Environment: ${process.env.NODE_ENV}`);
            console.log(`🔗 API URL: http://localhost:${PORT}/api`);
            console.log(`💚 Health check: http://localhost:${PORT}/api/health`);
            
            if (process.env.NODE_ENV === 'production') {
                console.log(`🚀 Railway deployment ready!`);
            }
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        
        if (process.env.NODE_ENV === 'production') {
            // Don't exit in production, allow Railway to restart
            console.log('🔄 Retrying in 10 seconds...');
            setTimeout(startServer, 10000);
        } else {
            process.exit(1);
        }
    }
};

// Start the server
startServer();

module.exports = app;
