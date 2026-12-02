import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import hospitalBedsController from '../controllers/hospitalBedsController.js';
import uploads from '../services/uploadService.js';

const router = Router();

router.get('/all-hospital-beds', authorize(['A', 'L']), hospitalBedsController.allHospitalBedsStatus);
router.get('/verify-checkout/:cdLeito', authorize(['A', 'L']), hospitalBedsController.verifyCheckout);

router.post('/check-list-items', authorize(['A', 'L']), uploads.uploadSignature.single('signature'), hospitalBedsController.checkListForm);

export default router;