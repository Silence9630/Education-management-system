import express from 'express';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../controllers/studentController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

// ✅ Allow both admin and teacher to manage students
router.route('/')
  .get(protect, getStudents)
  .post(protect, authorize('admin', 'teacher'), createStudent);

router.route('/:id')
  .put(protect, authorize('admin', 'teacher'), updateStudent)
  .delete(protect, authorize('admin', 'teacher'), deleteStudent);

export default router;