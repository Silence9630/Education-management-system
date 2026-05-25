import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { BookPlus, Edit2, Trash2 } from 'lucide-react';

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', description: '' });

  useEffect(() => { fetchCourses(); }, []);

  const fetchCourses = async () => {
    const { data } = await API.get('/courses');
    setCourses(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await API.put(`/courses/${editing._id}`, form);
      else await API.post('/courses', form);
      toast.success(editing ? 'Course updated' : 'Course created');
      fetchCourses();
      setModalOpen(false);
      setEditing(null);
      setForm({ name: '', code: '', description: '' });
    } catch (err) { toast.error(err.response?.data?.message); }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete course?')) { await API.delete(`/courses/${id}`); toast.success('Deleted'); fetchCourses(); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Manage Courses</h1>
        <button onClick={() => { setEditing(null); setForm({ name: '', code: '', description: '' }); setModalOpen(true); }} className="btn-primary flex gap-2"><BookPlus size={18} /> Add Course</button>
      </div>
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left">Name</th><th className="px-6 py-3 text-left">Code</th><th className="px-6 py-3 text-left">Description</th><th className="px-6 py-3 text-right">Actions</th></tr></thead>
          <tbody>
            {courses.map(course => (
              <tr key={course._id}><td className="px-6 py-4">{course.name}</td><td className="px-6 py-4">{course.code}</td><td className="px-6 py-4">{course.description}</td><td className="px-6 py-4 text-right space-x-2"><button onClick={() => { setEditing(course); setForm({ name: course.name, code: course.code, description: course.description }); setModalOpen(true); }} className="text-indigo-600"><Edit2 size={18} /></button><button onClick={() => handleDelete(course._id)} className="text-red-600"><Trash2 size={18} /></button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6"><h2 className="text-2xl font-bold mb-4">{editing ? 'Edit Course' : 'Add Course'}</h2><form onSubmit={handleSubmit} className="space-y-3"><input placeholder="Course Name" className="input-luxury" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /><input placeholder="Course Code" className="input-luxury" value={form.code} onChange={e => setForm({...form, code: e.target.value})} required /><textarea placeholder="Description" className="input-luxury" rows="2" value={form.description} onChange={e => setForm({...form, description: e.target.value})}></textarea><div className="flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Save</button></div></form></div>
        </div>
      )}
    </div>
  );
}