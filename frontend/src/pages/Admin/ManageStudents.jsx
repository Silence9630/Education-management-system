import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { UserPlus, Edit2, Trash2 } from 'lucide-react';

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ studentName: '', email: '', password: '', gender: 'Male', class: '', address: '' });

  useEffect(() => { fetchStudents(); }, []);

  const fetchStudents = async () => {
    const { data } = await API.get('/students');
    setStudents(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await API.put(`/students/${editing._id}`, form);
        toast.success('Student updated');
      } else {
        await API.post('/students', form);
        toast.success('Student created');
      }
      fetchStudents();
      setModalOpen(false);
      setEditing(null);
      setForm({ studentName: '', email: '', password: '', gender: 'Male', class: '', address: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this student?')) {
      await API.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetchStudents();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Manage Students</h1>
        <button onClick={() => { setEditing(null); setForm({ studentName: '', email: '', password: '', gender: 'Male', class: '', address: '' }); setModalOpen(true); }} className="btn-primary flex gap-2"><UserPlus size={18} /> Add Student</button>
      </div>
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th></tr></thead>
          <tbody>
            {students.map(student => (
              <tr key={student._id}><td className="px-6 py-4">{student.studentName}</td><td className="px-6 py-4">{student.userId?.email}</td><td className="px-6 py-4">{student.class}</td><td className="px-6 py-4 text-right space-x-2"><button onClick={() => { setEditing(student); setForm({ studentName: student.studentName, email: student.userId?.email, password: '', gender: student.gender, class: student.class, address: student.address }); setModalOpen(true); }} className="text-indigo-600"><Edit2 size={18} /></button><button onClick={() => handleDelete(student._id)} className="text-red-600 ml-2"><Trash2 size={18} /></button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">{editing ? 'Edit Student' : 'Add Student'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="text" placeholder="Full Name" className="input-luxury" value={form.studentName} onChange={e => setForm({...form, studentName: e.target.value})} required />
              <input type="email" placeholder="Email" className="input-luxury" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              <input type="password" placeholder="Password" className="input-luxury" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required={!editing} />
              <select className="input-luxury" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}><option>Male</option><option>Female</option><option>Other</option></select>
              <input type="text" placeholder="Class (e.g., Grade 10A)" className="input-luxury" value={form.class} onChange={e => setForm({...form, class: e.target.value})} required />
              <textarea placeholder="Address" className="input-luxury" value={form.address} onChange={e => setForm({...form, address: e.target.value})} rows="2"></textarea>
              <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Save</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}