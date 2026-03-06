import pool from '../config/db.js';

export const getUsers = async (_request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                id_user AS id,
                name_user AS name,
                phone_user AS phone,
                role_user AS role
            FROM users`
        );
        response.json(rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const getUserById = async (request, response) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                id_user AS id,
                name_user AS name,
                phone_user AS phone,
                role_user AS role
            FROM users
            WHERE id_user = ?`,
            [request.params.id]
        );

        if (rows.length === 0) {
            return response.status(404).json({ message: 'User not found' });
        }

        response.json(rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const createUser = async (request, response) => {
    const { name, phone, role = 'seller' } = request.body;

    if (!name) {
        return response.status(400).json({ message: 'Name is required' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO users (name_user, phone_user, role_user) VALUES (?, ?, ?)',
            [name, phone || null, role]
        );

        response.status(201).json({
            id: result.insertId,
            name,
            phone: phone || null,
            role
        });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const updateUser = async (request, response) => {
    const { name, phone, role } = request.body;

    if (!name) {
        return response.status(400).json({ message: 'Name is required' });
    }

    try {
        const [result] = await pool.query(
            'UPDATE users SET name_user = ?, phone_user = ?, role_user = ? WHERE id_user = ?',
            [name, phone || null, role || 'seller', request.params.id]
        );

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'User not found' });
        }

        response.json({ message: 'User updated' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

export const deleteUser = async (request, response) => {
    try {
        const [result] = await pool.query('DELETE FROM users WHERE id_user = ?', [request.params.id]);

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: 'User not found' });
        }

        response.json({ message: 'User deleted' });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};
