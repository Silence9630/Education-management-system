import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, UserPlus } from 'lucide-react';

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  useEffect(() => { fetchTeachers(); }, []);

  const fetchTeachers = async () => {
    const { data } = await API.get('/users');
    setTeachers(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await API.put(`/users/${editing._id}`, form);
        toast.success('Teacher updated');
      } else {
        await API.post('/users', form);
        toast.success('Teacher created');
      }
      fetchTeachers();
      setModalOpen(false);
      setEditing(null);
      setForm({ name: '', email: '', password: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this teacher?')) {
      await API.delete(`/users/${id}`);
      toast.success('Teacher deleted');
      fetchTeachers();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Manage Teachers</h1>
        <button onClick={() => { setEditing(null); setForm({ name: '', email: '', password: '' }); setModalOpen(true); }} className="btn-primary flex items-center gap-2"><UserPlus size={18} /> Add Teacher</button>
      </div>
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th></tr></thead>
          <tbody className="divide-y divide-gray-200">
            {teachers.map(teacher => (
              <tr key={teacher._id}><td className="px-6 py-4 whitespace-nowrap">{teacher.name}</td><td className="px-6 py-4 whitespace-nowrap">{teacher.email}</td><td className="px-6 py-4 whitespace-nowrap text-right space-x-2"><button onClick={() => { setEditing(teacher); setForm({ name: teacher.name, email: teacher.email, password: '' }); setModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900"><Edit2 size={18} /></button><button onClick={() => handleDelete(teacher._id)} className="text-red-600 hover:text-red-900"><Trash2 size={18} /></button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">{editing ? 'Edit Teacher' : 'Add Teacher'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Name" className="input-luxury" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              <input type="email" placeholder="Email" className="input-luxury" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              <input type="password" placeholder="Password" className="input-luxury" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required={!editing} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}