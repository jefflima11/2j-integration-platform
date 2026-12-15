import { Router } from 'express';
import { authMiddleware } from "../middlewares/authMiddleware.js";
import login from './loginRoutes.js';
import users from './userRoutes.js';
import informations from './informationsRoutes.js';
import hospitalBeds from './hospitalBedsRoutes.js';
import employees from './employeeRoutes.js';
import billingProcedure from './billingProcedureRoutes.js';
import configuration from './configurationRoutes.js';
import satisfactionSurvey from './satisfactionSurveyRoutes.js';
import checkList from './checkListRoutes.js'
import supplierEvaluation from './supplier-evaluation.js'

const router = Router();

router.use('/configuration', configuration)

router.use('/inf', informations);

router.use('/login', login);

router.use('/users', authMiddleware, users);

router.use('/hospital-beds', authMiddleware, hospitalBeds);

router.use('/employees', authMiddleware, employees);

router.use('/satisfaction-survey', authMiddleware, satisfactionSurvey);

router.use('/billing-procedure', authMiddleware, billingProcedure);

router.use('/check-list', authMiddleware, checkList);

router.use('/supplier-evaluation', authMiddleware, supplierEvaluation);

export default router;