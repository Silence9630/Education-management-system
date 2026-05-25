import express from 'express';
import {
  addTermMarks,
  getMarks,
  getMarksByCourse,
  getTeacherMarks,
  getStudentMarks,
  updateMark,
  deleteMark
} from '../controllers/marksController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('teacher', 'admin'), addTermMarks)
  .get(protect, getMarks);

router.get('/course/:courseId', protect, getMarksByCourse);
router.get('/my-marks', protect, authorize('teacher'), getTeacherMarks);
router.get('/student/:studentId', protect, getStudentMarks);

router.route('/:id')
  .put(protect, updateMark)
  .delete(protect, deleteMark);

export default router;