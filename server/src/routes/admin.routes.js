import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import * as adminController from '../controllers/admin.controller.js';

const router = Router();
router.use(auth, rbac('admin'));

router.get('/college', adminController.getCollege);
router.put('/college', adminController.updateCollege);
router.post('/college/setup-nft', adminController.setupNFT);
router.post('/college/setup-governance', adminController.setupGovernance);
router.get('/users', adminController.listUsers);
router.put('/users/:id/toggle', adminController.toggleUser);
router.post('/users/:id/create-wallet', adminController.createWallet);

export default router;
