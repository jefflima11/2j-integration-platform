import { Router } from 'express';
import * as databaseController from '../controllers/databaseController.js'

const router = Router();

router.post('/database', databaseController.setDatabase);
// router.post('/create-objects', databaseController.createObjects);

export default router;