import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), 'config/.env') });
dotenv.config();

const baseConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
};

const databaseName = process.env.DB_NAME;

if (!databaseName) {
    throw new Error('DB_NAME is not configured');
}

const adminPool = mysql.createPool(baseConfig);
try {
    await adminPool.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
} catch (error) {
    console.warn(`Could not create database automatically: ${error.message}`);
}

const pool = mysql.createPool({
    ...baseConfig,
    database: databaseName
});

export default pool;
