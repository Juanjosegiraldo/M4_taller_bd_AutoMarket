import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import pool from '../config/db.js';

dotenv.config({ path: path.resolve(process.cwd(), 'config/.env') });
dotenv.config();

const getDatabaseName = () => {
    const databaseName = process.env.DB_NAME;

    if (!databaseName) {
        throw new Error('DB_NAME is not configured');
    }

    return databaseName;
};

const getAdminConnection = async () => {
    return mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    });
};

const CREATE_TABLES_SQL = [
    `CREATE TABLE IF NOT EXISTS users (
        id_user INT AUTO_INCREMENT PRIMARY KEY,
        name_user VARCHAR(100) NOT NULL,
        phone_user VARCHAR(20),
        role_user ENUM('seller', 'buyer', 'both') NOT NULL DEFAULT 'seller'
    )`,
    `CREATE TABLE IF NOT EXISTS vehicles (
        id_vehicle INT AUTO_INCREMENT PRIMARY KEY,
        license_plate_vehicle VARCHAR(10) UNIQUE NOT NULL,
        brand_vehicle VARCHAR(50) NOT NULL,
        color_vehicle VARCHAR(50),
        status_vehicle VARCHAR(20),
        mileage_vehicle INT,
        purchase_price_vehicle DECIMAL(12,2),
        sale_price_vehicle DECIMAL(12,2),
        profit_vehicle DECIMAL(12,2)
    )`,
    `CREATE TABLE IF NOT EXISTS inventory (
        id_inventory INT AUTO_INCREMENT PRIMARY KEY,
        id_vehicle INT UNIQUE NOT NULL,
        id_seller INT NOT NULL,
        id_buyer INT NULL,
        entry_date DATE,
        sale_date DATE,
        operation_status ENUM('Available', 'Sold') NOT NULL DEFAULT 'Available',
        CONSTRAINT fk_inventory_vehicle FOREIGN KEY (id_vehicle) REFERENCES vehicles(id_vehicle) ON DELETE CASCADE,
        CONSTRAINT fk_inventory_seller FOREIGN KEY (id_seller) REFERENCES users(id_user),
        CONSTRAINT fk_inventory_buyer FOREIGN KEY (id_buyer) REFERENCES users(id_user)
    )`,
    `CREATE TABLE IF NOT EXISTS transactions (
        id_transaction INT AUTO_INCREMENT PRIMARY KEY,
        id_inventory INT NOT NULL,
        id_user INT NOT NULL,
        transaction_type ENUM('purchase', 'sale') NOT NULL,
        transaction_date DATE NOT NULL,
        CONSTRAINT uk_inventory_type UNIQUE (id_inventory, transaction_type),
        CONSTRAINT fk_transaction_inventory FOREIGN KEY (id_inventory) REFERENCES inventory(id_inventory) ON DELETE CASCADE,
        CONSTRAINT fk_transaction_user FOREIGN KEY (id_user) REFERENCES users(id_user)
    )`
];

export const createTables = async (_request, response) => {
    let connection;

    try {
        const databaseName = getDatabaseName();
        connection = await getAdminConnection();

        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
        await connection.query(`USE \`${databaseName}\``);

        for (const query of CREATE_TABLES_SQL) {
            await connection.query(query);
        }

        response.json({ message: `Database and tables created or verified successfully (${databaseName})` });
    } catch (error) {
        response.status(500).json({
            error: error.message,
            code: error.code,
            sqlMessage: error.sqlMessage
        });
    } finally {
        if (connection) {
            await connection.end();
        }
    }
};

export const dropTables = async (_request, response) => {
    try {
        await pool.query('SET FOREIGN_KEY_CHECKS = 0');
        await pool.query('DROP TABLE IF EXISTS transactions');
        await pool.query('DROP TABLE IF EXISTS inventory');
        await pool.query('DROP TABLE IF EXISTS vehicles');
        await pool.query('DROP TABLE IF EXISTS users');

        response.json({ message: 'Tables dropped successfully' });
    } catch (error) {
        response.status(500).json({
            error: error.message,
            code: error.code,
            sqlMessage: error.sqlMessage
        });
    } finally {
        try {
            await pool.query('SET FOREIGN_KEY_CHECKS = 1');
        } catch (_error) {
            // ignored
        }
    }
};

export const clearTablesData = async (_request, response) => {
    try {
        for (const query of CREATE_TABLES_SQL) {
            await pool.query(query);
        }

        await pool.query('SET FOREIGN_KEY_CHECKS = 0');
        await pool.query('TRUNCATE TABLE transactions');
        await pool.query('TRUNCATE TABLE inventory');
        await pool.query('TRUNCATE TABLE vehicles');
        await pool.query('TRUNCATE TABLE users');

        response.json({ message: 'Table data cleared successfully' });
    } catch (error) {
        response.status(500).json({
            error: error.message,
            code: error.code,
            sqlMessage: error.sqlMessage
        });
    } finally {
        try {
            await pool.query('SET FOREIGN_KEY_CHECKS = 1');
        } catch (_error) {
            // ignored
        }
    }
};

export const dropDatabase = async (_request, response) => {
    let connection;

    try {
        const databaseName = getDatabaseName();
        connection = await getAdminConnection();

        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query(`DROP DATABASE IF EXISTS \`${databaseName}\``);

        response.json({ message: `Database dropped successfully (${databaseName})` });
    } catch (error) {
        response.status(500).json({
            error: error.message,
            code: error.code,
            sqlMessage: error.sqlMessage
        });
    } finally {
        if (connection) {
            await connection.end();
        }
    }
};
