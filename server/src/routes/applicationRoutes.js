import { Router } from 'express';
import { deleteApplication, listApplications, saveApplication, updateApplication } from '../controllers/applicationController.js';

const router = Router();
router.get('/', listApplications);
router.post('/', saveApplication);
router.patch('/:id', updateApplication);
router.delete('/:id', deleteApplication);
export default router;
