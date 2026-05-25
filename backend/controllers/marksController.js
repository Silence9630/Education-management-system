import Marks from '../models/Marks.js';
import TeacherCourse from '../models/TeacherCourse.js';

// ========== TERM-BASED MARK ENTRY ==========
export const addTermMarks = async (req, res) => {
  try {
    const { studentId, courseId, term, assessmentType, marks } = req.body;
    const teacherId = req.user.id;

    const assignment = await TeacherCourse.findOne({ teacherId, courseId });
    if (!assignment) return res.status(403).json({ message: 'You are not assigned to this course' });

    const existing = await Marks.findOne({ studentId, courseId, term, assessmentType });
    if (existing) {
      existing.marks = marks;
      existing.teacherId = teacherId;
      await existing.save();
      return res.json(existing);
    }

    const newMarks = await Marks.create({ studentId, courseId, teacherId, term, assessmentType, marks });
    res.status(201).json(newMarks);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ========== GET ALL MARKS (with filters) ==========
export const getMarks = async (req, res) => {
  try {
    const { studentId, courseId, term } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (courseId) filter.courseId = courseId;
    if (term) filter.term = term;
    const marks = await Marks.find(filter).populate('studentId courseId teacherId');
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ========== GET MARKS BY COURSE (all terms, used for ranking) ==========
export const getMarksByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { term } = req.query;
    const filter = { courseId };
    if (term) filter.term = term;
    const marks = await Marks.find(filter)
      .populate('studentId', 'studentName class')
      .populate('teacherId', 'name')
      .sort({ marks: -1 });
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ========== GET MARKS ENTERED BY LOGGED-IN TEACHER ==========
export const getTeacherMarks = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const marks = await Marks.find({ teacherId })
      .populate('studentId', 'studentName class')
      .populate('courseId', 'name code')
      .sort({ term: 1, assessmentType: 1, marks: -1 });
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ========== GET ALL MARKS FOR A STUDENT (full annual data) ==========
export const getStudentMarks = async (req, res) => {
  try {
    const { studentId } = req.params;
    const marks = await Marks.find({ studentId })
      .populate('courseId', 'name code')
      .populate('teacherId', 'name')
      .sort({ term: 1, assessmentType: 1 });
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ========== UPDATE A MARK ==========
export const updateMark = async (req, res) => {
  try {
    const { id } = req.params;
    const { marks } = req.body;
    const mark = await Marks.findById(id);
    if (!mark) return res.status(404).json({ message: 'Mark not found' });
    if (mark.teacherId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own marks' });
    }
    mark.marks = marks;
    await mark.save();
    res.json(mark);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ========== DELETE MARK ==========
export const deleteMark = async (req, res) => {
  try {
    const { id } = req.params;
    const mark = await Marks.findById(id);
    if (!mark) return res.status(404).json({ message: 'Mark not found' });
    if (mark.teacherId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own marks' });
    }
    await mark.deleteOne();
    res.json({ message: 'Mark deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};