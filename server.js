import express from 'express';
import cors from 'cors';

import pool from './config/db.js';

import usersRoutes from './routes/users.routes.js';
import vehiclesRoutes from './routes/vehicles.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import transactionsRoutes from './routes/transactions.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import schemaRoutes from './routes/schema.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('.'));

try {
    const connection = await pool.getConnection();
    console.log('MySQL connected: pool ready');
    connection.release();
} catch (error) {
    console.error('MySQL error:', error.message);
}

app.use('/api/users', usersRoutes);
app.use('/api/vehicles', vehiclesRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/transactions', transactionsRoutes);
app.use('/api/csv-upload', uploadRoutes);
app.use('/api/schema', schemaRoutes);

app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok', message: 'Server is running' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`);
});
