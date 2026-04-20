import { Router } from 'express';
import * as driveController from '../controllers/drive.controller.js';
import { auth } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { User } from '../models/User.js';
import { success } from '../utils/response.js';

const router = Router();
router.use(auth);

router.get('/', driveController.list);

// Company list for TPO drive-creation dropdown (must be BEFORE /:id)
router.get('/companies', rbac('tpo', 'admin'), async (req, res) => {
  try {
    const companies = await User.find({
      role: 'company',
      collegeId: req.user.collegeId,
      isActive: true,
    }).select('name companyProfile');
    return success(res, { companies });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', driveController.getById);
router.post('/', rbac('tpo', 'admin'), driveController.create);
router.put('/:id', rbac('tpo', 'admin'), driveController.update);
router.delete('/:id', rbac('tpo', 'admin'), driveController.deleteDrive);
router.post('/:id/publish', rbac('tpo', 'admin'), driveController.publish);
router.post('/:id/close', rbac('tpo', 'admin'), driveController.close);
router.get('/:id/eligible-students', rbac('tpo', 'admin'), driveController.eligibleStudents);
router.get('/:id/applications', rbac('tpo', 'admin'), driveController.applications);

export default router;
