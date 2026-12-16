import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import * as supplierController from '../controllers/supplierEvaluationController.js'

const router = Router();

router.get('/all-suppliers', authorize(['A']), supplierController.allSuppliers);
router.get('/all-questions', authorize(['A']), supplierController.allQuestions);
router.get('/all-supplier-evaluations', authorize(['A']), supplierController.allSuppliersEvaluations);
router.get('/all-categories', authorize(['A']), supplierController.allCategories);
router.get('/all-companies', authorize(['A']), supplierController.allCompanies);
router.get('/all-sectors', authorize(['A']), supplierController.allSectors);

// router.post('/sync', authorize(['A']), supplierController.sync)
router.post('/new-evaluation/:id', authorize(['A']), supplierController.newEvaluation);
router.post('/reports/general', authorize(['A']), supplierController.rGeneral)
router.post('/accounts-payable', authorize(['A']), supplierController.allAccountsPayable)

router.patch('/update-evaluation/:id', authorize(['A']), supplierController.updateEvaluation)

export default router;