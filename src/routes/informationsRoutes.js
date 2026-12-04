import { Router } from 'express';
import { imageLogo } from '../controllers/imageController.js';
import * as infosController from '../controllers/infosController.js';
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.get('/', authMiddleware, infosController.infs);
router.get('/logo', imageLogo);

export default router;