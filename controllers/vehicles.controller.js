import pool from '../config/db.js';

export const getVehicles = async (_request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                id_vehicle AS id,
                license_plate_vehicle AS licensePlate,
                brand_vehicle AS brand,
                color_vehicle AS color,
                status_vehicle AS status,
                mileage_vehicle AS mileage,
                purchase_price_vehicle AS purchasePrice,
                sale_price_vehicle AS salePrice,
                profit_vehicle AS profit
            FROM vehicles`
        );
        response.json(rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const getVehicleById = async (request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                id_vehicle AS id,
                license_plate_vehicle AS licensePlate,
                brand_vehicle AS brand,
                color_vehicle AS color,
                status_vehicle AS status,
                mileage_vehicle AS mileage,
                purchase_price_vehicle AS purchasePrice,
                sale_price_vehicle AS salePrice,
                profit_vehicle AS profit
            FROM vehicles
            WHERE id_vehicle = ?`,
            [request.params.id]
        );

        if (rows.length === 0) {
            return response.status(404).json({ message: 'Vehicle not found' });
        }

        response.json(rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const createVehicle = async (request, response) => {
    const {
        licensePlate,
        brand,
        color,
        status,
        mileage,
        purchasePrice,
        salePrice,
        profit
    } = request.body;

    if (!licensePlate || !brand) {
        return response.status(400).json({ message: 'License plate and brand are required' });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO vehicles
            (
                license_plate_vehicle,
                brand_vehicle,
                color_vehicle,
                status_vehicle,
                mileage_vehicle,
                purchase_price_vehicle,
                sale_price_vehicle,
                profit_vehicle
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                licensePlate,
                brand,
                color || null,
                status || null,
                mileage ?? null,
                purchasePrice ?? null,
                salePrice ?? null,
                profit ?? null
            ]
        );

        response.status(201).json({ id: result.insertId, licensePlate, brand });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const updateVehicle = async (request, response) => {
    const {
        licensePlate,
        brand,
        color,
        status,
        mileage,
        purchasePrice,
        salePrice,
        profit
    } = request.body;

    if (!licensePlate || !brand) {
        return response.status(400).json({ message: 'License plate and brand are required' });
    }

    try {
        const [result] = await pool.query(
            `UPDATE vehicles SET
            license_plate_vehicle = ?,
            brand_vehicle = ?,
            color_vehicle = ?,
            status_vehicle = ?,
            mileage_vehicle = ?,
            purchase_price_vehicle = ?,
            sale_price_vehicle = ?,
            profit_vehicle = ?
            WHERE id_vehicle = ?`,
            [
                licensePlate,
                brand,
                color || null,
                status || null,
                mileage ?? null,
                purchasePrice ?? null,
                salePrice ?? null,
                profit ?? null,
                request.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'Vehicle not found' });
        }

        response.json({ message: 'Vehicle updated' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const deleteVehicle = async (request, response) => {
    try {
        const [result] = await pool.query('DELETE FROM vehicles WHERE id_vehicle = ?', [request.params.id]);

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'Vehicle not found' });
        }

        response.json({ message: 'Vehicle deleted' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};
