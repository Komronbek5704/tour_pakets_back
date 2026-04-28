const { pool } = require('../config/db');
const moment = require('moment');

class AdminController {
    // Get comprehensive admin statistics
    async getAdminStats(req, res) {
        try {
            const stats = {};

            // User Statistics
            const [userStats] = await pool.execute(`
                SELECT 
                    COUNT(*) as total_users,
                    COUNT(CASE WHEN role = 'admin' THEN 1 END) as admin_users,
                    COUNT(CASE WHEN role = 'user' THEN 1 END) as regular_users,
                    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as new_users_30_days,
                    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as new_users_7_days
                FROM users
            `);

            stats.users = userStats[0];

            // Booking Statistics
            const [bookingStats] = await pool.execute(`
                SELECT 
                    COUNT(*) as total_bookings,
                    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_bookings,
                    COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_bookings,
                    COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
                    COUNT(CASE WHEN payment_status = 'paid' THEN 1 END) as paid_bookings,
                    COUNT(CASE WHEN payment_status = 'pending' THEN 1 END) as unpaid_bookings,
                    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as bookings_30_days,
                    COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as bookings_7_days,
                    COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN t.price END), 0) as total_revenue
                FROM bookings b
                JOIN tours t ON b.tour_id = t.id
            `);

            stats.bookings = bookingStats[0];

            // Tour Statistics
            const [tourStats] = await pool.execute(`
                SELECT 
                    COUNT(*) as total_tours,
                    SUM(available_slots) as total_available_slots,
                    AVG(price) as average_price,
                    MIN(price) as min_price,
                    MAX(price) as max_price
                FROM tours
            `);

            stats.tours = tourStats[0];

            // Popular Tours (top 5 by bookings)
            const [popularTours] = await pool.execute(`
                SELECT 
                    t.id,
                    t.title,
                    t.price,
                    COUNT(b.id) as booking_count,
                    SUM(CASE WHEN b.payment_status = 'paid' THEN 1 ELSE 0 END) as paid_bookings,
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as revenue
                FROM tours t
                LEFT JOIN bookings b ON t.id = b.tour_id
                GROUP BY t.id, t.title, t.price
                ORDER BY booking_count DESC
                LIMIT 5
            `);

            stats.popular_tours = popularTours;

            // Daily Booking Statistics (last 30 days)
            const [dailyStats] = await pool.execute(`
                SELECT 
                    DATE(created_at) as date,
                    COUNT(*) as bookings,
                    COUNT(CASE WHEN payment_status = 'paid' THEN 1 END) as paid_bookings,
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as revenue
                FROM bookings b
                LEFT JOIN tours t ON b.tour_id = t.id
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date DESC
            `);

            stats.daily_bookings = dailyStats;

            // Monthly Statistics (last 12 months)
            const [monthlyStats] = await pool.execute(`
                SELECT 
                    DATE_FORMAT(created_at, '%Y-%m') as month,
                    COUNT(*) as bookings,
                    COUNT(CASE WHEN payment_status = 'paid' THEN 1 END) as paid_bookings,
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as revenue
                FROM bookings b
                LEFT JOIN tours t ON b.tour_id = t.id
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month DESC
            `);

            stats.monthly_bookings = monthlyStats;

            // Payment Method Distribution
            const [paymentMethods] = await pool.execute(`
                SELECT 
                    payment_method,
                    COUNT(*) as count,
                    COALESCE(SUM(t.price), 0) as total_amount
                FROM bookings b
                LEFT JOIN tours t ON b.tour_id = t.id
                WHERE payment_status = 'paid' AND payment_method IS NOT NULL
                GROUP BY payment_method
                ORDER BY count DESC
            `);

            stats.payment_methods = paymentMethods;

            // Recent Activity
            const [recentActivity] = await pool.execute(`
                SELECT 
                    'booking' as type,
                    b.id,
                    b.created_at,
                    u.name as user_name,
                    t.title as tour_title,
                    b.status,
                    b.payment_status
                FROM bookings b
                JOIN users u ON b.user_id = u.id
                JOIN tours t ON b.tour_id = t.id
                ORDER BY b.created_at DESC
                LIMIT 10
            `);

            stats.recent_activity = recentActivity;

            // Revenue Summary
            const [revenueSummary] = await pool.execute(`
                SELECT 
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as total_revenue,
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' AND b.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN t.price END), 0) as revenue_30_days,
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' AND b.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN t.price END), 0) as revenue_7_days,
                    COALESCE(AVG(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as average_booking_value
                FROM bookings b
                LEFT JOIN tours t ON b.tour_id = t.id
            `);

            stats.revenue = revenueSummary[0];

            // Calculate growth rates
            const [previousMonthBookings] = await pool.execute(`
                SELECT COUNT(*) as count
                FROM bookings
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 60 DAY) 
                AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
            `);

            const currentMonthBookings = stats.bookings.bookings_30_days || 0;
            const previousMonthCount = previousMonthBookings[0].count || 0;
            
            stats.growth = {
                bookings_growth: previousMonthCount > 0 
                    ? ((currentMonthBookings - previousMonthCount) / previousMonthCount * 100).toFixed(2)
                    : 0,
                users_growth: stats.users.new_users_30_days > 0 
                    ? (stats.users.new_users_30_days / stats.users.total_users * 100).toFixed(2)
                    : 0
            };

            res.json({
                success: true,
                data: {
                    stats,
                    last_updated: new Date().toISOString()
                }
            });

        } catch (error) {
            console.error('Get admin stats error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get admin statistics',
                error: error.message
            });
        }
    }

    // Get detailed booking analytics
    async getBookingAnalytics(req, res) {
        try {
            const { period = '30', tour_id, status, payment_status } = req.query;
            
            let whereClause = 'WHERE 1=1';
            const params = [];

            // Add period filter
            if (period && period !== 'all') {
                whereClause += ' AND b.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)';
                params.push(parseInt(period));
            }

            // Add tour filter
            if (tour_id) {
                whereClause += ' AND b.tour_id = ?';
                params.push(tour_id);
            }

            // Add status filter
            if (status) {
                whereClause += ' AND b.status = ?';
                params.push(status);
            }

            // Add payment status filter
            if (payment_status) {
                whereClause += ' AND b.payment_status = ?';
                params.push(payment_status);
            }

            const [analytics] = await pool.execute(`
                SELECT 
                    b.id,
                    b.booking_date,
                    b.status,
                    b.payment_status,
                    b.payment_method,
                    b.created_at,
                    b.paid_at,
                    u.name as user_name,
                    u.email as user_email,
                    u.phone as user_phone,
                    t.title as tour_title,
                    t.price as tour_price,
                    DATEDIFF(b.booking_date, b.created_at) as days_until_travel
                FROM bookings b
                JOIN users u ON b.user_id = u.id
                JOIN tours t ON b.tour_id = t.id
                ${whereClause}
                ORDER BY b.created_at DESC
                LIMIT 1000
            `, params);

            // Calculate summary statistics
            const summary = {
                total_bookings: analytics.length,
                pending_bookings: analytics.filter(b => b.status === 'pending').length,
                confirmed_bookings: analytics.filter(b => b.status === 'confirmed').length,
                cancelled_bookings: analytics.filter(b => b.status === 'cancelled').length,
                paid_bookings: analytics.filter(b => b.payment_status === 'paid').length,
                unpaid_bookings: analytics.filter(b => b.payment_status === 'pending').length,
                total_revenue: analytics.reduce((sum, b) => sum + (b.payment_status === 'paid' ? b.tour_price : 0), 0),
                average_revenue: analytics.length > 0 
                    ? analytics.reduce((sum, b) => sum + (b.payment_status === 'paid' ? b.tour_price : 0), 0) / analytics.filter(b => b.payment_status === 'paid').length 
                    : 0
            };

            res.json({
                success: true,
                data: {
                    analytics,
                    summary,
                    filters: { period, tour_id, status, payment_status }
                }
            });

        } catch (error) {
            console.error('Get booking analytics error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get booking analytics',
                error: error.message
            });
        }
    }

    // Get user analytics
    async getUserAnalytics(req, res) {
        try {
            const [userAnalytics] = await pool.execute(`
                SELECT 
                    u.id,
                    u.name,
                    u.email,
                    u.phone,
                    u.created_at as registration_date,
                    COUNT(b.id) as total_bookings,
                    COUNT(CASE WHEN b.payment_status = 'paid' THEN 1 END) as paid_bookings,
                    COUNT(CASE WHEN b.status = 'cancelled' THEN 1 END) as cancelled_bookings,
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as total_spent,
                    COALESCE(AVG(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as average_booking_value,
                    MAX(b.created_at) as last_booking_date,
                    COUNT(CASE WHEN b.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as recent_bookings
                FROM users u
                LEFT JOIN bookings b ON u.id = b.user_id
                LEFT JOIN tours t ON b.tour_id = t.id
                GROUP BY u.id, u.name, u.email, u.phone, u.created_at
                ORDER BY total_spent DESC, total_bookings DESC
                LIMIT 100
            `);

            // User segmentation
            const segmentation = {
                new_users: userAnalytics.filter(u => moment().diff(u.registration_date, 'days') <= 30).length,
                active_users: userAnalytics.filter(u => u.recent_bookings > 0).length,
                high_value_users: userAnalytics.filter(u => u.total_spent > 1000).length,
                inactive_users: userAnalytics.filter(u => u.total_bookings === 0).length
            };

            res.json({
                success: true,
                data: {
                    users: userAnalytics,
                    segmentation,
                    total_users: userAnalytics.length
                }
            });

        } catch (error) {
            console.error('Get user analytics error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get user analytics',
                error: error.message
            });
        }
    }

    // Get tour performance analytics
    async getTourPerformance(req, res) {
        try {
            const [tourPerformance] = await pool.execute(`
                SELECT 
                    t.id,
                    t.title,
                    t.description,
                    t.price,
                    t.available_slots,
                    t.created_at,
                    COUNT(b.id) as total_bookings,
                    COUNT(CASE WHEN b.payment_status = 'paid' THEN 1 END) as paid_bookings,
                    COUNT(CASE WHEN b.status = 'cancelled' THEN 1 END) as cancelled_bookings,
                    COUNT(CASE WHEN b.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as recent_bookings,
                    COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as total_revenue,
                    COALESCE(AVG(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as average_price_paid,
                    (t.available_slots - COUNT(CASE WHEN b.status != 'cancelled' THEN 1 END)) as remaining_slots,
                    (COUNT(CASE WHEN b.status != 'cancelled' THEN 1 END) * 100.0 / t.available_slots) as occupancy_rate
                FROM tours t
                LEFT JOIN bookings b ON t.id = b.tour_id
                GROUP BY t.id, t.title, t.description, t.price, t.available_slots, t.created_at
                ORDER BY total_revenue DESC, total_bookings DESC
            `);

            // Tour categorization
            const categories = {
                high_performing: tourPerformance.filter(t => t.total_revenue > 2000 || t.paid_bookings > 5),
                moderate_performing: tourPerformance.filter(t => t.total_revenue >= 500 && t.total_revenue <= 2000),
                low_performing: tourPerformance.filter(t => t.total_revenue < 500 || t.paid_bookings < 2),
                fully_booked: tourPerformance.filter(t => t.occupancy_rate >= 90),
                available: tourPerformance.filter(t => t.occupancy_rate < 90)
            };

            res.json({
                success: true,
                data: {
                    tours: tourPerformance,
                    categories,
                    total_tours: tourPerformance.length
                }
            });

        } catch (error) {
            console.error('Get tour performance error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get tour performance analytics',
                error: error.message
            });
        }
    }

    // Export analytics data
    async exportAnalytics(req, res) {
        try {
            const { type = 'bookings', format = 'json' } = req.query;
            
            let data;
            let filename;

            switch (type) {
                case 'bookings':
                    const [bookings] = await pool.execute(`
                        SELECT 
                            b.id as booking_id,
                            u.name as customer_name,
                            u.email as customer_email,
                            u.phone as customer_phone,
                            t.title as tour_title,
                            t.price as tour_price,
                            b.booking_date,
                            b.status as booking_status,
                            b.payment_status,
                            b.payment_method,
                            b.created_at as booking_created,
                            b.paid_at
                        FROM bookings b
                        JOIN users u ON b.user_id = u.id
                        JOIN tours t ON b.tour_id = t.id
                        ORDER BY b.created_at DESC
                    `);
                    data = bookings;
                    filename = `bookings_export_${moment().format('YYYY-MM-DD')}`;
                    break;

                case 'users':
                    const [users] = await pool.execute(`
                        SELECT 
                            u.id,
                            u.name,
                            u.email,
                            u.phone,
                            u.role,
                            u.created_at as registration_date,
                            COUNT(b.id) as total_bookings,
                            COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as total_spent
                        FROM users u
                        LEFT JOIN bookings b ON u.id = b.user_id
                        LEFT JOIN tours t ON b.tour_id = t.id
                        GROUP BY u.id, u.name, u.email, u.phone, u.role, u.created_at
                        ORDER BY u.created_at DESC
                    `);
                    data = users;
                    filename = `users_export_${moment().format('YYYY-MM-DD')}`;
                    break;

                case 'tours':
                    const [tours] = await pool.execute(`
                        SELECT 
                            t.id,
                            t.title,
                            t.description,
                            t.price,
                            t.available_slots,
                            t.created_at as tour_created,
                            COUNT(b.id) as total_bookings,
                            COUNT(CASE WHEN b.payment_status = 'paid' THEN 1 END) as paid_bookings,
                            COALESCE(SUM(CASE WHEN b.payment_status = 'paid' THEN t.price END), 0) as total_revenue
                        FROM tours t
                        LEFT JOIN bookings b ON t.id = b.tour_id
                        GROUP BY t.id, t.title, t.description, t.price, t.available_slots, t.created_at
                        ORDER BY total_revenue DESC
                    `);
                    data = tours;
                    filename = `tours_export_${moment().format('YYYY-MM-DD')}`;
                    break;

                default:
                    throw new Error('Invalid export type');
            }

            if (format === 'csv') {
                // Convert to CSV
                const csv = this.convertToCSV(data);
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
                res.send(csv);
            } else {
                // Return JSON
                res.json({
                    success: true,
                    data,
                    filename,
                    exported_at: new Date().toISOString()
                });
            }

        } catch (error) {
            console.error('Export analytics error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to export analytics',
                error: error.message
            });
        }
    }

    // Helper method to convert data to CSV
    convertToCSV(data) {
        if (!data || data.length === 0) {
            return '';
        }

        const headers = Object.keys(data[0]);
        const csvHeaders = headers.join(',');
        
        const csvRows = data.map(row => {
            return headers.map(header => {
                const value = row[header];
                // Handle null/undefined values
                if (value === null || value === undefined) {
                    return '';
                }
                // Handle strings with commas
                if (typeof value === 'string' && value.includes(',')) {
                    return `"${value}"`;
                }
                return value;
            }).join(',');
        });

        return [csvHeaders, ...csvRows].join('\n');
    }
}

module.exports = new AdminController();
