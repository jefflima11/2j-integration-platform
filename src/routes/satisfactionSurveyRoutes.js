import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import infoPatients from '../controllers/satisfactionSurveyController.js';

const router = Router();

router.get('/all-pacients-today', authorize(['A', 'O']), infoPatients.returnDischargedPatients)
router.get('/:cdPatient', authorize(['A', 'O']), infoPatients.returnInfoPatients);

export default router;