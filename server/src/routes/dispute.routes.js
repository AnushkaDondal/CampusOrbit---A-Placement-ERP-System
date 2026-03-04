import { Router } from 'express';
import * as disputeController from '../controllers/dispute.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();
router.use(auth);

router.post('/', rbac('student'), disputeController.create);
router.get('/', rbac('tpo', 'admin'), disputeController.list);
router.get('/:id', disputeController.getById);
router.post('/:id/vote', rbac('tpo', 'admin'), disputeController.vote);
router.post('/:id/execute', rbac('admin'), disputeController.execute);

export default router;
