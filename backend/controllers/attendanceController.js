import Attendance from '../models/Attendance.js';

export const markAttendance = async (req, res) => {
  try {
    const { studentId, date, status } = req.body;
    const attendance = await Attendance.create({ studentId, date, status });
    res.status(201).json(attendance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getAttendance = async (req, res) => {
  try {
    const { studentId } = req.query;
    const filter = studentId ? { studentId } : {};
    const records = await Attendance.find(filter).populate('studentId');
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAbsentStudents = async (req, res) => {
  try {
    const { date } = req.query;
    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    const absentRecords = await Attendance.find({ date: { $gte: start, $lt: end }, status: 'absent' }).populate('studentId');
    res.json(absentRecords.map(a => a.studentId));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// backend/controllers/attendanceController.js
export const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const attendance = await Attendance.findById(id);
    if (!attendance) return res.status(404).json({ message: 'Attendance record not found' });
    // Optional: only teacher/admin can delete
    await attendance.deleteOne();
    res.json({ message: 'Attendance record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};