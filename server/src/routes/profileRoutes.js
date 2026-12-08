import { Router } from 'express';
import multer from 'multer';
import { getHistory, getProfile, updatePreferences, uploadResume } from '../controllers/profileController.js';
import { httpError } from '../utils/httpError.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => file.mimetype === 'application/pdf'
    ? callback(null, true)
    : callback(httpError(400, 'Upload a PDF resume.'))
});
router.get('/', getProfile);
router.get('/history', getHistory);
router.post('/upload-resume', upload.single('resume'), uploadResume);
router.patch('/preferences', updatePreferences);
export default router;
