import pool from '../config/db.js';

export const getTransactions = async (_request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                t.id_transaction AS id,
                t.id_inventory AS inventoryId,
                t.id_user AS userId,
                t.transaction_type AS type,
                t.transaction_date AS date,
                v.license_plate_vehicle AS licensePlate,
                u.name_user AS userName
            FROM transactions t
            JOIN inventory i ON i.id_inventory = t.id_inventory
            JOIN vehicles v ON v.id_vehicle = i.id_vehicle
            JOIN users u ON u.id_user = t.id_user`
        );

        response.json(rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const getTransactionById = async (request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                id_transaction AS id,
                id_inventory AS inventoryId,
                id_user AS userId,
                transaction_type AS type,
                transaction_date AS date
            FROM transactions
            WHERE id_transaction = ?`,
            [request.params.id]
        );

        if (rows.length === 0) {
            return response.status(404).json({ message: 'Transaction not found' });
        }

        response.json(rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const createTransaction = async (request, response) => {
    const {
        inventoryId,
        userId,
        type,
        date
    } = request.body;

    if (!inventoryId || !userId || !type || !date) {
        return response.status(400).json({
            message: 'inventoryId, userId, type, and date are required'
        });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO transactions
            (id_inventory, id_user, transaction_type, transaction_date)
            VALUES (?, ?, ?, ?)`,
            [inventoryId, userId, type, date]
        );

        response.status(201).json({ id: result.insertId });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const updateTransaction = async (request, response) => {
    const {
        inventoryId,
        userId,
        type,
        date
    } = request.body;

    if (!inventoryId || !userId || !type || !date) {
        return response.status(400).json({
            message: 'inventoryId, userId, type, and date are required'
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE transactions SET
            id_inventory = ?,
            id_user = ?,
            transaction_type = ?,
            transaction_date = ?
            WHERE id_transaction = ?`,
            [
                inventoryId,
                userId,
                type,
                date,
                request.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'Transaction not found' });
        }

        response.json({ message: 'Transaction updated' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const deleteTransaction = async (request, response) => {
    try {
        const [result] = await pool.query('DELETE FROM transactions WHERE id_transaction = ?', [request.params.id]);

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'Transaction not found' });
        }

        response.json({ message: 'Transaction deleted' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};
