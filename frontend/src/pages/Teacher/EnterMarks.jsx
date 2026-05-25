// src/pages/Teacher/EnterMarks.jsx (term‑based)
import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { Award, Save } from 'lucide-react';

export default function EnterMarks() {
  const [students, setStudents] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [form, setForm] = useState({
    studentId: '',
    courseId: '',
    term: 1,
    assessmentType: 'CT',
    marks: ''
  });

  useEffect(() => {
    API.get('/students').then(res => setStudents(res.data));
    API.get('/assignments/teacher').then(res => setMyCourses(res.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/marks', form);
      toast.success(`Marks saved: Term ${form.term} ${form.assessmentType}`);
      setForm({ ...form, studentId: '', marks: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Award className="text-purple-600" /> Enter Term Marks</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <select value={form.studentId} onChange={e => setForm({...form, studentId: e.target.value})} className="input-luxury" required>
            <option value="">Select Student</option>
            {students.map(s => <option key={s._id} value={s._id}>{s.studentName} ({s.class})</option>)}
          </select>
          <select value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})} className="input-luxury" required>
            <option value="">Select Course</option>
            {myCourses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={form.term} onChange={e => setForm({...form, term: parseInt(e.target.value)})} className="input-luxury" required>
            <option value={1}>1st Term</option>
            <option value={2}>2nd Term</option>
            <option value={3}>3rd Term</option>
          </select>
          <div className="flex gap-4">
            <label className="flex items-center gap-2"><input type="radio" value="CT" checked={form.assessmentType === 'CT'} onChange={() => setForm({...form, assessmentType: 'CT'})} /> Continuous Assessment (CT)</label>
            <label className="flex items-center gap-2"><input type="radio" value="EX" checked={form.assessmentType === 'EX'} onChange={() => setForm({...form, assessmentType: 'EX'})} /> Exam (EX)</label>
          </div>
          <input type="number" placeholder="Marks (0-100)" min="0" max="100" className="input-luxury" value={form.marks} onChange={e => setForm({...form, marks: e.target.value})} required />
          <button type="submit" className="btn-primary w-full flex justify-center gap-2"><Save size={18}/> Save</button>
        </form>
      </div>
    </div>
  );
}