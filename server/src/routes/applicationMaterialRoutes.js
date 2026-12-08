import { Router } from 'express';
import { approveResumeVersion, downloadResumePdf, generateResumeVersion, listResumeVersions } from '../controllers/applicationMaterialController.js';

const router = Router();
router.get('/', listResumeVersions);
router.post('/generate', generateResumeVersion);
router.post('/approve', approveResumeVersion);
router.get('/:id/pdf', downloadResumePdf);
export default router;
