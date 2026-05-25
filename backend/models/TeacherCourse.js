import mongoose from 'mongoose';

const teacherCourseSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedAt: { type: Date, default: Date.now }
});

teacherCourseSchema.index({ teacherId: 1, courseId: 1 }, { unique: true });
export default mongoose.model('TeacherCourse', teacherCourseSchema);