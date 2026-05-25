import express from 'express';
import { assignCourseToTeacher, getTeacherCourses, removeCourseFromTeacher } from '../controllers/courseAssignmentController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();
router.post('/', protect, authorize('admin'), assignCourseToTeacher);
router.get('/teacher/:teacherId?', protect, getTeacherCourses);
router.delete('/', protect, authorize('admin'), removeCourseFromTeacher);
export default router;