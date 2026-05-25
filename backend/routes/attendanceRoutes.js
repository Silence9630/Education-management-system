// backend/routes/attendanceRoutes.js
import express from 'express';
import { markAttendance, getAttendance, getAbsentStudents, deleteAttendance } from '../controllers/attendanceController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('teacher', 'admin'), markAttendance)
  .get(protect, getAttendance);

router.get('/absent', protect, getAbsentStudents);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteAttendance);

export default router;