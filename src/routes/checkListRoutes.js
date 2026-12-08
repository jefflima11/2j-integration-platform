import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import  * as BedsController from '../controllers/hospitalBedsController.js';
import * as uploads from '../services/uploadService.js';

const router = Router();

router.get('/all-hospital-beds', authorize(['A', 'L']), BedsController.allHospitalBedsStatus);
router.get('/verify-checkout/:cdLeito', authorize(['A', 'L']), BedsController.verifyCheckout);

router.post('/check-list-items', authorize(['A', 'L']), uploads.uploadSignature.single('signature'), BedsController.checkListForm);

export default router;