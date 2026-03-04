import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { dashboard, drives, driveApplicants, companyProfile } from '../controllers/company.controller.js';

const router = Router();

router.use(auth);
router.use(rbac('company'));

router.get('/dashboard', dashboard);
router.get('/drives', drives);
router.get('/drives/:id/applicants', driveApplicants);
router.get('/profile', companyProfile);

export default router;
