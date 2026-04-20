import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();
router.use(auth, rbac('tpo', 'admin'));

router.get('/overview', analyticsController.overview);
router.get('/placement-stats', analyticsController.placementStats);
router.get('/branch-wise', analyticsController.branchWise);
router.get('/company-wise', analyticsController.companyWise);
router.get('/company-wise-detailed', analyticsController.companyWiseDetailed);
router.get('/integrity-health', analyticsController.integrityHealth);

export default router;
