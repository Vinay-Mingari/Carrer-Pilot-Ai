import { Router } from 'express';
import { listInternships, syncInternships } from '../controllers/internshipController.js';

const router = Router();
router.get('/', listInternships);
router.post('/sync', syncInternships);
export default router;
