INSERT INTO products (name, description, price, stock_quantity, category, image_url) 
SELECT 'Apple MacBook Air M3', '13.6-inch Liquid Retina display, 8GB Unified Memory, 256GB SSD storage', 1099.99, 15, 'Electronics', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Apple MacBook Air M3');

INSERT INTO products (name, description, price, stock_quantity, category, image_url) 
SELECT 'Sony WH-1000XM5 Headphones', 'Industry Leading Noise Canceling with Auto NC Optimizer, 30hr battery life', 349.99, 25, 'Audio', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Sony WH-1000XM5 Headphones');

INSERT INTO products (name, description, price, stock_quantity, category, image_url) 
SELECT 'Logitech MX Master 3S', 'Performance Wireless Mouse, Quiet Clicks, 8K DPI Sensor, Bluetooth & USB-C', 99.99, 40, 'Accessories', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop&q=60'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Logitech MX Master 3S');

INSERT INTO products (name, description, price, stock_quantity, category, image_url) 
SELECT 'Keychron K2 Keyboard', 'Wireless Bluetooth / USB-C mechanical keyboard with Gateron Brown switches', 79.99, 30, 'Accessories', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Keychron K2 Keyboard');

INSERT INTO products (name, description, price, stock_quantity, category, image_url) 
SELECT 'Dell UltraSharp 27" 4K', 'U2723QE IPS Black technology, 4K UHD, USB-C Hub, 100% sRGB', 549.99, 10, 'Electronics', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Dell UltraSharp 27" 4K');

INSERT INTO products (name, description, price, stock_quantity, category, image_url) 
SELECT 'Samsung Galaxy S24 Ultra', 'AI-powered flagship smartphone, 200MP camera, Snapdragon 8 Gen 3, S-Pen', 1299.99, 18, 'Mobile', 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=60'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Samsung Galaxy S24 Ultra');
