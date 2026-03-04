import { Router } from 'express';
import * as appController from '../controllers/application.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();
router.use(auth);

router.post('/', rbac('student'), appController.apply);
router.get('/my', rbac('student'), appController.myApplications);
router.get('/:id', appController.getById);
router.put('/:id/status', rbac('tpo', 'admin'), appController.updateStatus);
router.put('/:id/round', rbac('tpo', 'admin'), appController.updateRound);
router.post('/:id/shortlist', rbac('tpo', 'admin'), appController.shortlist);
router.post('/:id/select', rbac('tpo', 'admin'), appController.select);
router.post('/:id/reject', rbac('tpo', 'admin'), appController.reject);

export default router;
