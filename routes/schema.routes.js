import { Router } from 'express';
import {
    createTables,
    dropTables,
    clearTablesData,
    dropDatabase
} from '../controllers/schema.controller.js';

const router = Router();

router.post('/create', createTables);
router.delete('/drop', dropTables);
router.delete('/clear', clearTablesData);
router.delete('/drop-database', dropDatabase);

export default router;
