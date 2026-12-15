import { Router } from 'express';
import * as databaseController from '../controllers/databaseController.js'

const router = Router();

router.post('/database', databaseController.setDatabase);

export default router;