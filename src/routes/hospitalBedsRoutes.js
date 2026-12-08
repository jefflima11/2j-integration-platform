import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import * as BedsController from '../controllers/hospitalBedsController.js';

const router = Router();

router.get('/status', authorize(['A', 'L', 'N']), BedsController.hospitalBedsStatus);
router.get('/cleaning-request', authorize(['A', 'L', 'N']), BedsController.cleaningRequest);
router.get('/request-waiting-confirmation', authorize(['A', 'L']), BedsController.waitingConfirmation);

router.patch('/update-cleaning-request/:request', authorize(['N', 'A', 'L']), BedsController.updateCleanRequest);
router.patch('/confirm-cleaning-request/:request', authorize(['A', 'L']), BedsController.confirmCleanRequest);
router.patch('/refuse-cleaning-request/:request', authorize(['A', 'L']), BedsController.refuseCleanRequest);

export default router;