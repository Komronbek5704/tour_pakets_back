const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
    console.log('🔄 Testing database connection...');
    
    const config = {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        charset: 'utf8mb4'
    };
    
    console.log('Connection config:', {
        host: config.host,
        user: config.user,
        password: config.password ? '***' : '(empty)'
    });
    
    try {
        const connection = await mysql.createConnection(config);
        console.log('✅ Database connection successful!');
        
        // Test creating database
        await connection.execute('CREATE DATABASE IF NOT EXISTS tourvoyage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        console.log('✅ Database created/verified successfully!');
        
        await connection.end();
        console.log('✅ Connection closed successfully');
        
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('Full error:', error);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('\n💡 Possible solutions:');
            console.log('1. Make sure MySQL server is running');
            console.log('2. Check if MySQL is installed');
            console.log('3. Verify the connection details in .env file');
            console.log('4. Check if MySQL is running on the correct port (default: 3306)');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n💡 Possible solutions:');
            console.log('1. Check MySQL username and password');
            console.log('2. Make sure the user has necessary privileges');
            console.log('3. Try using root user with correct password');
        }
    }
}

testConnection();
