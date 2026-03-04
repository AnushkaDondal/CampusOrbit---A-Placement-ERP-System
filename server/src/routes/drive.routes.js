import { Router } from 'express';
import * as driveController from '../controllers/drive.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();
router.use(auth);

router.get('/', driveController.list);
router.get('/:id', driveController.getById);
router.post('/', rbac('tpo', 'admin'), driveController.create);
router.put('/:id', rbac('tpo', 'admin'), driveController.update);
router.post('/:id/publish', rbac('tpo', 'admin'), driveController.publish);
router.post('/:id/close', rbac('tpo', 'admin'), driveController.close);
router.get('/:id/eligible-students', rbac('tpo', 'admin'), driveController.eligibleStudents);
router.get('/:id/applications', rbac('tpo', 'admin'), driveController.applications);

export default router;
