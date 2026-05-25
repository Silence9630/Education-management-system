import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  term: { type: Number, enum: [1, 2, 3], required: true },
  assessmentType: { type: String, enum: ['CT', 'EX'], required: true },
  marks: { type: Number, required: true, min: 0, max: 100 }
});

marksSchema.index({ studentId: 1, courseId: 1, term: 1, assessmentType: 1 }, { unique: true });

export default mongoose.model('Marks', marksSchema);