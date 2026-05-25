import TeacherCourse from '../models/TeacherCourse.js';

export const assignCourseToTeacher = async (req, res) => {
  try {
    const { teacherId, courseId } = req.body;
    const existing = await TeacherCourse.findOne({ teacherId, courseId });
    if (existing) return res.status(400).json({ message: 'Course already assigned to this teacher' });
    const assignment = await TeacherCourse.create({ teacherId, courseId, assignedBy: req.user.id });
    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTeacherCourses = async (req, res) => {
  try {
    const teacherId = req.params.teacherId || req.user.id;
    const assignments = await TeacherCourse.find({ teacherId }).populate('courseId');
    res.json(assignments.map(a => a.courseId));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeCourseFromTeacher = async (req, res) => {
  try {
    const { teacherId, courseId } = req.body;
    await TeacherCourse.findOneAndDelete({ teacherId, courseId });
    res.json({ message: 'Course unassigned' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};