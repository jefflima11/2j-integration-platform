import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import * as billingController from '../controllers/billingProcedureController.js';
import * as uploads from '../services/uploadService.js';

const router = Router();

router.get('/return-competence-analytics',
    authorize(['A']),
    (req, res) => billingController.getCompetence(req, res, 'A')
);

router.get('/return-competence-synthetic',
    authorize(['A']),
    (req, res) => billingController.getCompetence(req, res, 'S')
);

router.post('/import', uploads.uploadFile.single('file'), authorize(['A']), billingController.importFile);
router.post('/update', authorize(['A']), billingController.insertData);

router.delete('/delete', authorize(['A']), billingController.deleteCompetence)
router.delete('/delete/last-competence', authorize(['A']), billingController.deleteLastCompetence);
router.delete('/delete/last-competence/:idTable', authorize(['A']), billingController.deleteLastCompetence)

export default router;