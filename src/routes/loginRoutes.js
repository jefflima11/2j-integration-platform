import { Router } from 'express';
import * as loginController from '../controllers/loginController.js';
import * as loginLimiter from '../middlewares/loginLimiter.js'


const router = Router();

router.post("/", loginLimiter.loginLimiter, loginController.returnLogin);

export default router;