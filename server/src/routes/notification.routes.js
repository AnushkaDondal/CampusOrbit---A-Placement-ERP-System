import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getMyNotifications, markRead, markAllRead, getUnreadCount } from '../controllers/notification.controller.js';

const router = Router();
router.use(auth);

router.get('/', getMyNotifications);
router.get('/unread-count', getUnreadCount);
router.post('/mark-read', markRead);
router.post('/mark-all-read', markAllRead);

export default router;
