import { Router } from 'express';
import * as integrityController from '../controllers/integrity.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();
router.use(auth);

router.post('/anchor/:driveId', rbac('tpo', 'admin'), integrityController.anchorDrive);
router.get('/anchors', rbac('tpo', 'admin'), integrityController.listAnchors);
router.get('/anchors/:id', integrityController.getAnchor);
router.get('/audit-log', rbac('tpo', 'admin'), integrityController.auditLog);

export default router;
