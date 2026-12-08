import { Router } from 'express';
import { getSkillGap } from '../controllers/skillGapController.js';

const router = Router();
router.get('/:internshipId', getSkillGap);
export default router;
