const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    charset: 'utf8mb4'
};

const initDatabase = async () => {
    try {
        console.log('🔄 Initializing database...');
        
        // Create connection without database
        const connection = await mysql.createConnection(dbConfig);
        
        // Create database if not exists
        await connection.execute('CREATE DATABASE IF NOT EXISTS tourvoyage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        console.log('✅ Database created successfully');
        
        // Use the database
        await connection.execute('USE tourvoyage');
        
        // Create tables
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                username VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('user', 'admin') DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS tours (
                id INT PRIMARY KEY AUTO_INCREMENT,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                available_slots INT NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS bookings (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                tour_id INT NOT NULL,
                booking_date DATE NOT NULL,
                status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE
            )
        `);
        
        console.log('✅ Tables created successfully');
        
        // Check if admin user exists
        const [adminCheck] = await connection.execute('SELECT id FROM users WHERE username = ?', ['admin']);
        
        if (adminCheck.length === 0) {
            // Hash admin password (123456)
            const hashedPassword = await bcrypt.hash('123456', 10);
            
            // Insert admin user
            await connection.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Administrator', '+998901234567', 'admin', hashedPassword, 'admin']
            );
            console.log('✅ Admin user created successfully');
        } else {
            console.log('ℹ️ Admin user already exists');
        }
        
        // Check if test users exist
        const [userCheck] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE role = ?', ['user']);
        
        if (userCheck[0].count === 0) {
            // Hash user passwords
            const hashedPassword = await bcrypt.hash('123456', 10);
            
            // Insert test users
            await connection.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Ali Karimov', '+998901234568', 'ali_karimov', hashedPassword, 'user']
            );
            
            await connection.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Fotima Ahmedova', '+998901234569', 'fotima_ahmedova', hashedPassword, 'user']
            );
            
            await connection.execute(
                'INSERT INTO users (name, phone, username, password, role) VALUES (?, ?, ?, ?, ?)',
                ['Jahongir Usmanov', '+998901234570', 'jahongir_usmanov', hashedPassword, 'user']
            );
            
            console.log('✅ Test users created successfully');
        } else {
            console.log('ℹ️ Test users already exist');
        }
        
        // Check if tours exist
        const [tourCheck] = await connection.execute('SELECT COUNT(*) as count FROM tours');
        
        if (tourCheck[0].count === 0) {
            // Insert tour packages
            await connection.execute(`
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
            
            console.log('✅ Tour packages created successfully');
        } else {
            console.log('ℹ️ Tour packages already exist');
        }
        
        await connection.end();
        console.log('🎉 Database initialization completed successfully!');
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        process.exit(1);
    }
};

// Run initialization
initDatabase();
