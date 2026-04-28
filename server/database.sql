-- TourVoyage Tourism Booking System Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS tourvoyage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tourvoyage;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tours table
CREATE TABLE tours (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    available_slots INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    tour_id INT NOT NULL,
    booking_date DATE NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE
);

-- Insert test data
-- Insert admin user (password: 123456 - will be hashed in the application)
INSERT INTO users (name, phone, username, password, role) VALUES
('Administrator', '+998901234567', 'admin', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin');

-- Insert regular users
INSERT INTO users (name, phone, username, password, role) VALUES
('Ali Karimov', '+998901234568', 'ali_karimov', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'user'),
('Fotima Ahmedova', '+998901234569', 'fotima_ahmedova', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'user'),
('Jahongir Usmanov', '+998901234570', 'jahongir_usmanov', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'user');

-- Insert tour packages
INSERT INTO tours (title, description, price, available_slots) VALUES
('Dubay Tour', 'Dubay shahriga 7 kunlik sayohat. 5 yulduzli mehmonxona, transfer, ekskursiyalar dasturi bilan.', 2500.00, 15),
('Istanbul Tour', 'Turkiyaning Istanbul shahriga 5 kunlik madaniy-sayohat turi. Tarixiy joylar, bozorlar, va dengiz sayohati.', 1200.00, 20),
'Samarkand Tour', 'Samarkand shahrining qadimiy obidalari bilan tanishish. 3 kunlik mahalliy tur.', 300.00, 30),
('Buxoro Tour', 'Buxoro shahriga 2 kunlik sayohat. Meʼmoriy yodgorliklar, madaniy dasturlar.', 250.00, 25),
('Toshkent Tour', 'Oʻzbekiston poytaxti Toshkentga 1 kunlik ekskursiya. Zamonaviy shahar va tarixiy joylar.', 150.00, 40),
('Pariz Tour', 'Fransiyaning Parij shahriga 7 kunlik romantik sayohat. Eyfel minorasi, Luvr, Disneylend.', 3500.00, 10),
('London Tour', 'Buyuk Britaniyaning London shahriga 6 kunlik sayohat. Big Ben, London koʻprigi, Britaniya muzeyi.', 2800.00, 12),
('Sharja Tour', 'BAA ning Sharja shahriga 4 kunlik oilaviy tur. Daryosayoh, qumli plyajlar, xaridlar.', 1800.00, 18);
