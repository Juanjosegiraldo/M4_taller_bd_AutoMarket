CREATE DATABASE IF NOT EXISTS db_automarket_pro;

USE db_automarket_pro;

CREATE TABLE IF NOT EXISTS users (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    name_user VARCHAR(100) NOT NULL,
    phone_user VARCHAR(20),
    role_user ENUM('seller', 'buyer', 'both') NOT NULL DEFAULT 'seller'
);

CREATE TABLE IF NOT EXISTS vehicles (
    id_vehicle INT AUTO_INCREMENT PRIMARY KEY,
    license_plate_vehicle VARCHAR(10) UNIQUE NOT NULL,
    brand_vehicle VARCHAR(50) NOT NULL,
    color_vehicle VARCHAR(50),
    status_vehicle VARCHAR(20),
    mileage_vehicle INT,
    purchase_price_vehicle DECIMAL(12,2),
    sale_price_vehicle DECIMAL(12,2),
    profit_vehicle DECIMAL(12,2)
);

CREATE TABLE IF NOT EXISTS inventory (
    id_inventory INT AUTO_INCREMENT PRIMARY KEY,
    id_vehicle INT UNIQUE NOT NULL,
    id_seller INT NOT NULL,
    id_buyer INT NULL,
    operation_status ENUM('Available', 'Sold') DEFAULT 'Available',
    entry_date DATE,
    sale_date DATE,
    FOREIGN KEY (id_vehicle) REFERENCES vehicles(id_vehicle) ON DELETE CASCADE,
    FOREIGN KEY (id_seller) REFERENCES users(id_user),
    FOREIGN KEY (id_buyer) REFERENCES users(id_user)
);

CREATE TABLE IF NOT EXISTS transactions (
    id_transaction INT AUTO_INCREMENT PRIMARY KEY,
    id_inventory INT NOT NULL,
    id_user INT NOT NULL,
    transaction_type ENUM('purchase', 'sale') NOT NULL,
    transaction_date DATE NOT NULL,
    UNIQUE KEY uk_inventory_type (id_inventory, transaction_type),
    FOREIGN KEY (id_inventory) REFERENCES inventory(id_inventory) ON DELETE CASCADE,
    FOREIGN KEY (id_user) REFERENCES users(id_user)
);
