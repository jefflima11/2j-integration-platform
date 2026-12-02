import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import hospitalBedsController from '../controllers/hospitalBedsController.js';

const router = Router();

router.get('/status', authorize(['A', 'L', 'N']), hospitalBedsController.hospitalBedsStatus);
router.get('/cleaning-request', authorize(['A', 'L', 'N']), hospitalBedsController.cleaningRequest);
router.get('/request-waiting-confirmation', authorize(['A', 'L']), hospitalBedsController.waitingConfirmation);

router.patch('/update-cleaning-request/:request', authorize(['N', 'A', 'L']), hospitalBedsController.updateCleanRequest);
router.patch('/confirm-cleaning-request/:request', authorize(['A', 'L']), hospitalBedsController.confirmCleanRequest);
router.patch('/refuse-cleaning-request/:request', authorize(['A', 'L']), hospitalBedsController.refuseCleanRequest);

export default router;