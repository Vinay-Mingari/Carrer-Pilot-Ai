import { Router } from 'express';
import { generateMatches, listMatches } from '../controllers/matchController.js';

const router = Router();
router.get('/', listMatches);
router.post('/generate', generateMatches);
export default router;
