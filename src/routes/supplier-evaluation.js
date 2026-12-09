import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import * as supplierController from '../controllers/supplierEvaluationController.js'

const router = Router();

router.get('/all-suppliers', authorize(['A']), supplierController.allSuppliers);

// router.post('/sync', authorize(['A']), supplierController.sync)
router.post('/new-evaluation/:id', authorize(['A']), supplierController.newEvaluation)

export default router;