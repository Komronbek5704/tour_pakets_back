const mysql = require('mysql2/promise');
require('dotenv').config();

// Database configuration for Railway MySQL
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'tourvoyage',
    port: process.env.DB_PORT || 3306,
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // SSL configuration for Railway
    ssl: process.env.DB_SSL === 'true' ? {
        rejectUnauthorized: false
    } : false,
    // Additional connection options for Railway
    acquireTimeout: 60000,
    timeout: 60000,
    reconnect: true
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test connection
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        console.log(`📊 Connected to: ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`);
        connection.release();
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('🔧 Connection details:', {
            host: dbConfig.host,
            port: dbConfig.port,
            database: dbConfig.database,
            user: dbConfig.user,
            ssl: dbConfig.ssl
        });
        
        if (error.code === 'ECONNREFUSED') {
            console.error('💡 Make sure MySQL server is running and accessible');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('💡 Check database credentials');
        } else if (error.code === 'ENOTFOUND') {
            console.error('💡 Check database host configuration');
        }
        
        // Don't exit in production, allow retry
        if (process.env.NODE_ENV !== 'production') {
            process.exit(1);
        }
    }
};

// Initialize database tables
const initializeDatabase = async () => {
    try {
        console.log('🔄 Initializing database tables...');
        
        // Create users table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                username VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('user', 'admin') DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        // Create tours table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS tours (
                id INT PRIMARY KEY AUTO_INCREMENT,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                available_slots INT NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        // Create bookings table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS bookings (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                tour_id INT NOT NULL,
                booking_date DATE NOT NULL,
                status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
                payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
                payment_method VARCHAR(50) DEFAULT NULL,
                payment_id VARCHAR(100) DEFAULT NULL,
                paid_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
                INDEX idx_user_id (user_id),
                INDEX idx_tour_id (tour_id),
                INDEX idx_status (status),
                INDEX idx_payment_status (payment_status),
                INDEX idx_booking_date (booking_date)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        console.log('✅ Database tables initialized successfully');
        
        // Insert test data if tables are empty
        await insertTestData();
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        throw error;
    }
};

// Insert test data
const insertTestData = async () => {
    try {
        console.log('🔄 Checking for test data...');
        
        // Check if admin user exists
        const [adminCheck] = await pool.execute('SELECT COUNT(*) as count FROM users WHERE role = ?', ['admin']);
        
        if (adminCheck[0].count === 0) {
            console.log('📝 Inserting test data...');
            
            const bcrypt = require('bcryptjs');
            const hashedPassword = await bcrypt.hash('123456', 10);
            
            // Insert admin user
            await pool.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Administrator', '+998901234567', 'admin', hashedPassword, 'admin']
            );
            
            // Insert test users
            await pool.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Ali Karimov', '+998901234568', 'ali_karimov', hashedPassword, 'user']
            );
            
            await pool.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Fotima Ahmedova', '+998901234569', 'fotima_ahmedova', hashedPassword, 'user']
            );
            
            await pool.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Jahongir Usmanov', '+998901234570', 'jahongir_usmanov', hashedPassword, 'user']
            );
            
            // Insert tour packages
            await pool.execute(`
                INSERT INTO tours (title, description, price, available_slots) VALUES
                ('Dubay Tour', 'Dubay shahriga 7 kunlik sayohat. 5 yulduzli mehmonxona, transfer, ekskursiyalar dasturi bilan.', 2500.00, 15),
                ('Istanbul Tour', 'Turkiyaning Istanbul shahriga 5 kunlik madaniy-sayohat turi. Tarixiy joylar, bozorlar, va dengiz sayohati.', 1200.00, 20),
                ('Samarkand Tour', 'Samarkand shahrining qadimiy obidalari bilan tanishish. 3 kunlik mahalliy tur.', 300.00, 30),
                ('Buxoro Tour', 'Buxoro shahriga 2 kunlik sayohat. Meʼmoriy yodgorliklar, madaniy dasturlar.', 250.00, 25),
                ('Toshkent Tour', 'Oʻzbekiston poytaxti Toshkentga 1 kunlik ekskursiya. Zamonaviy shahar va tarixiy joylar.', 150.00, 40),
                ('Pariz Tour', 'Fransiyaning Parij shahriga 7 kunlik romantik sayohat. Eyfel minorasi, Luvr, Disneylend.', 3500.00, 10),
                ('London Tour', 'Buyuk Britaniyaning London shahriga 6 kunlik sayohat. Big Ben, London koʻprigi, Britaniya muzeyi.', 2800.00, 12),
                ('Sharja Tour', 'BAA ning Sharja shahriga 4 kunlik oilaviy tur. Daryosayoh, qumli plyajlar, xaridlar.', 1800.00, 18)
            `);
            
            console.log('✅ Test data inserted successfully');
        } else {
            console.log('ℹ️ Test data already exists');
        }
        
    } catch (error) {
        console.error('❌ Failed to insert test data:', error.message);
        throw error;
    }
};

module.exports = {
    pool,
    testConnection,
    initializeDatabase
};
