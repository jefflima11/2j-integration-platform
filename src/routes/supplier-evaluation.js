import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import * as supplierController from '../controllers/supplierEvaluationController.js'

const router = Router();

router.get('/all-suppliers', authorize(['A']), supplierController.allSuppliers);

export default router;