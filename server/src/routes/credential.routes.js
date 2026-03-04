import { Router } from 'express';
import * as credController from '../controllers/credential.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();

router.post('/mint/:applicationId', auth, rbac('tpo', 'admin'), credController.mint);
router.post('/mint-batch/:driveId', auth, rbac('tpo', 'admin'), credController.mintBatch);
router.get('/qr/:tokenId', credController.getQR); // public
router.post('/verify', credController.verify); // public
router.get('/my', auth, rbac('student'), credController.myCredentials);

export default router;
