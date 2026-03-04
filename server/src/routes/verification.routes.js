import { Router } from 'express';
import * as verifyController from '../controllers/verification.controller.js';
import { auth } from '../middleware/auth.js';
import { chaincraftLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public routes — no auth required
router.post('/record', chaincraftLimiter, verifyController.verifyRecord);
router.post('/chain-proof', chaincraftLimiter, verifyController.chainProof);
router.get('/drive/:driveId', auth, verifyController.verifyDrive);

export default router;
