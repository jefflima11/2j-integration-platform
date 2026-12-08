import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import * as satisfactionSurveyController from '../controllers/satisfactionSurveyController.js';

const router = Router();

router.get('/all-pacients-today', authorize(['A', 'O']), satisfactionSurveyController.returnDischargedPatients)
// router.get('/:cdPatient', authorize(['A', 'O']), satisfactionSurveyController.returnInfoPatients);

export default router;