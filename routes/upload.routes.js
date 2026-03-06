import { Router } from 'express';
import multer from 'multer';
import { uploadCsv } from '../controllers/upload.controller.js';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.post('/', upload.single('file'), uploadCsv);

export default router;
