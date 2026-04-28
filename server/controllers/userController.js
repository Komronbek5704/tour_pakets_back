const { pool } = require('../config/db');

// Get all users (admin only)
const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.execute(
            'SELECT id, name, phone, username, role, created_at FROM users ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            data: {
                users
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get users',
            error: error.message
        });
    }
};

// Get user by ID (admin only)
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const [users] = await pool.execute(
            'SELECT id, name, phone, username, role, created_at FROM users WHERE id = ?',
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: {
                user: users[0]
            }
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get user',
            error: error.message
        });
    }
};

// Update user (admin only)
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, role } = req.body;

        // Check if user exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE id = ?',
            [id]
        );

        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update user
        await pool.execute(
            'UPDATE users SET name = ?, phone = ?, role = ? WHERE id = ?',
            [name, phone, role, id]
        );

        // Get updated user
        const [updatedUser] = await pool.execute(
            'SELECT id, name, phone, username, role, created_at FROM users WHERE id = ?',
            [id]
        );

        res.json({
            success: true,
            message: 'User updated successfully',
            data: {
                user: updatedUser[0]
            }
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update user',
            error: error.message
        });
    }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if user exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE id = ?',
            [id]
        );

        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if user has bookings
        const [bookings] = await pool.execute(
            'SELECT COUNT(*) as count FROM bookings WHERE user_id = ?',
            [id]
        );

        if (bookings[0].count > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete user with existing bookings'
            });
        }

        // Delete user
        await pool.execute('DELETE FROM users WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete user',
            error: error.message
        });
    }
};

// Get user statistics (admin only)
const getUserStats = async (req, res) => {
    try {
        const [totalUsers] = await pool.execute('SELECT COUNT(*) as count FROM users');
        const [adminUsers] = await pool.execute("SELECT COUNT(*) as count FROM users WHERE role = 'admin'");
        const [regularUsers] = await pool.execute("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
        const [recentUsers] = await pool.execute(
            'SELECT COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
        );

        res.json({
            success: true,
            data: {
                stats: {
                    total: totalUsers[0].count,
                    admins: adminUsers[0].count,
                    users: regularUsers[0].count,
                    recent: recentUsers[0].count
                }
            }
        });
    } catch (error) {
        console.error('Get user stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get user statistics',
            error: error.message
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getUserStats
};
