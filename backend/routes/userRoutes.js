// backend/routes/userRoutes.js
import express from 'express';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

// All routes are protected and only accessible by admin
router.route('/')
  .get(protect, authorize('admin'), getTeachers)
  .post(protect, authorize('admin'), createTeacher);

router.route('/:id')
  .put(protect, authorize('admin'), updateTeacher)
  .delete(protect, authorize('admin'), deleteTeacher);

export default router;