import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { filterCandidates, listShortlists, getShortlist } from '../controllers/ai.controller.js';

const router = Router();

router.use(auth);

router.post('/filter/:driveId', rbac('tpo', 'admin', 'company'), filterCandidates);
router.get('/shortlists', rbac('tpo', 'admin', 'company'), listShortlists);
router.get('/shortlists/:id', rbac('tpo', 'admin', 'company'), getShortlist);

export default router;
