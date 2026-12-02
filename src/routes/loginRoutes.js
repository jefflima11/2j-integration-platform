import { Router } from 'express';
import loginController from '../controllers/loginController.js';
import loginLimiter from '../middlewares/loginLimiter.js'


const router = Router();

router.post("/", loginLimiter.loginLimiter, loginController.returnLogin);

export default router;