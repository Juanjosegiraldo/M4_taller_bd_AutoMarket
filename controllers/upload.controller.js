import fs from 'fs';
import csv from 'csv-parser';
import pool from '../config/db.js';

const parseCsvFile = (filePath) => {
    return new Promise((resolve, reject) => {
        const rows = [];

        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => rows.push(data))
            .on('end', () => resolve(rows))
            .on('error', reject);
    });
};

const toNumberOrNull = (value) => {
    if (value === undefined || value === null || value === '') {
        return null;
    }

    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
};

const toDateOrNull = (value) => {
    return value || null;
};

const normalizeOperationStatus = (value) => {
    const normalized = String(value || '').trim().toLowerCase();
    if (normalized === 'vendido') {
        return 'Sold';
    }
    return 'Available';
};

const upsertTransaction = async ({
    inventoryId,
    userId,
    type,
    date
}) => {
    if (!inventoryId || !userId || !type || !date) {
        return false;
    }

    await pool.query(
        `INSERT INTO transactions
        (id_inventory, id_user, transaction_type, transaction_date)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        id_user = VALUES(id_user),
        transaction_date = VALUES(transaction_date)`,
        [inventoryId, userId, type, date]
    );

    return true;
};

const resolveRole = (currentRole, nextRole) => {
    if (!currentRole) {
        return nextRole;
    }

    if (currentRole === nextRole) {
        return currentRole;
    }

    return 'both';
};

const findOrCreateUser = async (name, phone, baseRole) => {
    if (!name) {
        return null;
    }

    const [existingRows] = await pool.query(
        'SELECT id_user, role_user FROM users WHERE name_user = ? AND (phone_user = ? OR (phone_user IS NULL AND ? IS NULL)) LIMIT 1',
        [name, phone || null, phone || null]
    );

    if (existingRows.length > 0) {
        const current = existingRows[0];
        const role = resolveRole(current.role_user, baseRole);

        if (role !== current.role_user) {
            await pool.query('UPDATE users SET role_user = ? WHERE id_user = ?', [role, current.id_user]);
        }

        return current.id_user;
    }

    const [result] = await pool.query(
        'INSERT INTO users (name_user, phone_user, role_user) VALUES (?, ?, ?)',
        [name, phone || null, baseRole]
    );

    return result.insertId;
};

export const uploadCsv = async (request, response) => {
    if (!request.file) {
        return response.status(400).json({ message: 'A CSV file is required in the file field' });
    }

    const stats = {
        users: 0,
        vehicles: 0,
        inventoryRecords: 0,
        transactions: 0,
        rows: 0
    };

    try {
        const rows = await parseCsvFile(request.file.path);

        for (const row of rows) {
            stats.rows += 1;

            const sellerId = await findOrCreateUser(
                row.nombre_vendedor?.trim(),
                row.telefono_vendedor?.trim(),
                'seller'
            );

            const buyerId = await findOrCreateUser(
                row.nombre_comprador?.trim(),
                row.telefono_comprador?.trim(),
                'buyer'
            );

            if (sellerId) {
                stats.users += 1;
            }
            if (buyerId) {
                stats.users += 1;
            }

            await pool.query(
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
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                brand_vehicle = VALUES(brand_vehicle),
                color_vehicle = VALUES(color_vehicle),
                status_vehicle = VALUES(status_vehicle),
                mileage_vehicle = VALUES(mileage_vehicle),
                purchase_price_vehicle = VALUES(purchase_price_vehicle),
                sale_price_vehicle = VALUES(sale_price_vehicle),
                profit_vehicle = VALUES(profit_vehicle)`,
                [
                    row.placa?.trim(),
                    row.marca?.trim(),
                    row.color?.trim() || null,
                    row.estado_vehiculo?.trim() || null,
                    toNumberOrNull(row.kilometraje),
                    toNumberOrNull(row.precio_compra),
                    toNumberOrNull(row.precio_venta),
                    toNumberOrNull(row.ganancia)
                ]
            );

            const [[vehicle]] = await pool.query(
                'SELECT id_vehicle FROM vehicles WHERE license_plate_vehicle = ?',
                [row.placa?.trim()]
            );

            await pool.query(
                `INSERT INTO inventory
                (id_vehicle, id_seller, id_buyer, entry_date, sale_date, operation_status)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                id_seller = VALUES(id_seller),
                id_buyer = VALUES(id_buyer),
                entry_date = VALUES(entry_date),
                sale_date = VALUES(sale_date),
                operation_status = VALUES(operation_status)`,
                [
                    vehicle.id_vehicle,
                    sellerId,
                    buyerId,
                    toDateOrNull(row.fecha_ingreso),
                    toDateOrNull(row.fecha_venta),
                    normalizeOperationStatus(row.estado_operacion)
                ]
            );

            const [[inventory]] = await pool.query(
                'SELECT id_inventory FROM inventory WHERE id_vehicle = ?',
                [vehicle.id_vehicle]
            );

            const purchaseRecorded = await upsertTransaction({
                inventoryId: inventory.id_inventory,
                userId: sellerId,
                type: 'purchase',
                date: toDateOrNull(row.fecha_ingreso)
            });

            const saleRecorded = await upsertTransaction({
                inventoryId: inventory.id_inventory,
                userId: buyerId,
                type: 'sale',
                date: toDateOrNull(row.fecha_venta)
            });

            if (purchaseRecorded) {
                stats.transactions += 1;
            }
            if (saleRecorded) {
                stats.transactions += 1;
            }

            stats.vehicles += 1;
            stats.inventoryRecords += 1;
        }

        response.json({
            message: 'Bulk upload completed successfully',
            stats
        });
    } catch (error) {
        response.status(500).json({ error: error.message });
    } finally {
        fs.unlink(request.file.path, () => {});
    }
};
