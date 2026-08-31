-- =============================================
-- Product Service Database Schema (MySQL)
-- Database Name: product_db
-- =============================================

CREATE DATABASE IF NOT EXISTS product_db;
USE product_db;

DROP TABLE IF EXISTS products;

CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    category VARCHAR(100) NOT NULL,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed Initial Demo Products
INSERT INTO products (name, description, price, stock_quantity, category, image_url) VALUES
('Apple MacBook Air M3', '13.6-inch Liquid Retina display, 8GB Unified Memory, 256GB SSD storage', 1099.99, 15, 'Electronics', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60'),
('Sony WH-1000XM5 Wireless Headphones', 'Industry Leading Noise Canceling with Auto NC Optimizer, 30hr battery life', 349.99, 25, 'Audio', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60'),
('Logitech MX Master 3S', 'Performance Wireless Mouse, Quiet Clicks, 8K DPI Sensor, Bluetooth & USB-C', 99.99, 40, 'Accessories', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop&q=60'),
('Keychron K2 Mechanical Keyboard', 'Wireless Bluetooth / USB-C wired mechanical keyboard with Gateron Brown switches', 79.99, 30, 'Accessories', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60'),
('Dell UltraSharp 27" 4K Monitor', 'U2723QE IPS Black technology, 4K UHD, USB-C Hub, 100% sRGB', 549.99, 10, 'Electronics', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60'),
('Samsung Galaxy S24 Ultra', 'AI-powered flagship smartphone, 200MP camera, Snapdragon 8 Gen 3, S-Pen', 1299.99, 18, 'Mobile', 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=60');
