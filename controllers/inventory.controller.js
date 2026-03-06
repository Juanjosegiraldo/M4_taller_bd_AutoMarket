import pool from '../config/db.js';

export const getInventory = async (_request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                i.id_inventory AS id,
                i.id_vehicle AS vehicleId,
                i.id_seller AS sellerId,
                i.id_buyer AS buyerId,
                i.entry_date AS entryDate,
                i.sale_date AS saleDate,
                i.operation_status AS operationStatus,
                v.license_plate_vehicle AS licensePlate,
                seller.name_user AS sellerName,
                buyer.name_user AS buyerName
            FROM inventory i
            JOIN vehicles v ON v.id_vehicle = i.id_vehicle
            JOIN users seller ON seller.id_user = i.id_seller
            LEFT JOIN users buyer ON buyer.id_user = i.id_buyer`
        );

        response.json(rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const getInventoryById = async (request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                id_inventory AS id,
                id_vehicle AS vehicleId,
                id_seller AS sellerId,
                id_buyer AS buyerId,
                entry_date AS entryDate,
                sale_date AS saleDate,
                operation_status AS operationStatus
            FROM inventory
            WHERE id_inventory = ?`,
            [request.params.id]
        );

        if (rows.length === 0) {
            return response.status(404).json({ message: 'Inventory record not found' });
        }

        response.json(rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const createInventory = async (request, response) => {
    const {
        vehicleId,
        sellerId,
        buyerId,
        entryDate,
        saleDate,
        operationStatus = 'Available'
    } = request.body;

    if (!vehicleId || !sellerId) {
        return response.status(400).json({ message: 'vehicleId and sellerId are required' });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO inventory
            (id_vehicle, id_seller, id_buyer, entry_date, sale_date, operation_status)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                vehicleId,
                sellerId,
                buyerId || null,
                entryDate || null,
                saleDate || null,
                operationStatus
            ]
        );

        response.status(201).json({ id: result.insertId });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const updateInventory = async (request, response) => {
    const {
        vehicleId,
        sellerId,
        buyerId,
        entryDate,
        saleDate,
        operationStatus
    } = request.body;

    if (!vehicleId || !sellerId || !operationStatus) {
        return response.status(400).json({ message: 'vehicleId, sellerId, and operationStatus are required' });
    }

    try {
        const [result] = await pool.query(
            `UPDATE inventory SET
            id_vehicle = ?,
            id_seller = ?,
            id_buyer = ?,
            entry_date = ?,
            sale_date = ?,
            operation_status = ?
            WHERE id_inventory = ?`,
            [
                vehicleId,
                sellerId,
                buyerId || null,
                entryDate || null,
                saleDate || null,
                operationStatus,
                request.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'Inventory record not found' });
        }

        response.json({ message: 'Inventory updated' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const deleteInventory = async (request, response) => {
    try {
        const [result] = await pool.query('DELETE FROM inventory WHERE id_inventory = ?', [request.params.id]);

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'Inventory record not found' });
        }

        response.json({ message: 'Inventory record deleted' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};
