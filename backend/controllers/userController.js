// backend/controllers/userController.js
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

// Get all teachers (users with role 'teacher')
export const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new teacher
export const createTeacher = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    // Force role to be 'teacher' for security
    if (role && role !== 'teacher') {
      return res.status(400).json({ message: 'Only teacher accounts can be created here' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: 'teacher' });
    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a teacher
export const updateTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findById(req.params.id);
    
    // Verify teacher exists and has role 'teacher'
    if (!user || user.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    // Update fields only if provided
    if (name) user.name = name;
    if (email) user.email = email;
    
    // Only hash and update password if a non-empty string is provided
    if (password && password.trim() !== '') {
      user.password = await bcrypt.hash(password, 10);
    }
    
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a teacher
export const deleteTeacher = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user || user.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};