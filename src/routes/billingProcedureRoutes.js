import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import billingProcedureController from '../controllers/billingProcedureController.js';
import uploads from '../services/uploadService.js';

const router = Router();

router.get('/return-competence-analytics',
    authorize(['A']),
    (req, res) => billingProcedureController.getCompetenceController(req, res, 'A')
);
router.get('/return-competence-synthetic',
    authorize(['A']),
    (req, res) => billingProcedureController.getCompetenceController(req, res, 'S')
);

router.post('/import', uploads.uploadFile.single('file'), authorize(['A']), billingProcedureController.importFile);
router.post('/update', authorize(['A']), billingProcedureController.insertData);

router.delete('/delete', authorize(['A']), billingProcedureController.deleteCompetence)
router.delete('/delete/last-competence', authorize(['A']), billingProcedureController.deleteLastCompetence);
router.delete('/delete/last-competence/:idTable', authorize(['A']), billingProcedureController.deleteLastCompetence)

export default router;