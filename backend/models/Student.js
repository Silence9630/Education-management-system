import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  studentName: { type: String, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  class: { type: String, required: true },
  address: { type: String }
});

export default mongoose.model('Student', studentSchema);