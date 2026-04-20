import { Router } from 'express';
import multer from 'multer';
import * as studentController from '../controllers/student.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac, ownOrRbac } from '../middleware/rbac.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const router = Router();

router.use(auth);
router.get('/', rbac('tpo', 'admin'), studentController.list);
router.get('/:id', ownOrRbac('tpo', 'admin'), studentController.getById);
router.put('/:id/profile', ownOrRbac(), studentController.updateProfile);
router.post('/:id/resume', ownOrRbac(), upload.single('resume'), studentController.uploadResume);
router.get('/:id/integrity', ownOrRbac('tpo'), studentController.getIntegrity);
router.post('/:id/skill-gap', ownOrRbac(), studentController.skillGapAnalysis);
router.post('/:id/resume-score', ownOrRbac(), studentController.resumeScore);

export default router;
