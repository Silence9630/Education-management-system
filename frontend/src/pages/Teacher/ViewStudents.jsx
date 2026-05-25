import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { Users, Plus, Edit2, Trash2, Search, Save, X } from 'lucide-react';

export default function ViewStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    studentName: '',
    email: '',
    password: '',
    gender: 'Male',
    class: '',
    address: ''
  });

  useEffect(() => { fetchStudents(); }, []);

  const fetchStudents = async () => {
    const { data } = await API.get('/students');
    setStudents(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        // Update student
        await API.put(`/students/${editing._id}`, form);
        toast.success('Student updated');
      } else {
        // Create new student
        await API.post('/students', form);
        toast.success('Student created');
      }
      fetchStudents();
      setModalOpen(false);
      setEditing(null);
      setForm({ studentName: '', email: '', password: '', gender: 'Male', class: '', address: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving student');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this student permanently?')) {
      await API.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetchStudents();
    }
  };

  const openEditModal = (student) => {
    setEditing(student);
    setForm({
      studentName: student.studentName,
      email: student.userId?.email || '',
      password: '',
      gender: student.gender,
      class: student.class,
      address: student.address || ''
    });
    setModalOpen(true);
  };

  const filteredStudents = students.filter(s =>
    s.studentName.toLowerCase().includes(search.toLowerCase()) ||
    s.class?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
          <Users /> Manage Students
        </h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or class"
              className="input-luxury pl-10 w-64"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={() => { setEditing(null); setForm({ studentName: '', email: '', password: '', gender: 'Male', class: '', address: '' }); setModalOpen(true); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} /> Add Student
          </button>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredStudents.map(student => (
              <tr key={student._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap font-medium">{student.studentName}</td>
                <td className="px-6 py-4 whitespace-nowrap">{student.userId?.email}</td>
                <td className="px-6 py-4 whitespace-nowrap">{student.class}</td>
                <td className="px-6 py-4 whitespace-nowrap">{student.gender}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                  <button onClick={() => openEditModal(student)} className="text-indigo-600 hover:text-indigo-900 transition" title="Edit">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(student._id)} className="text-red-600 hover:text-red-900 transition ml-2" title="Delete">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No students found. Click "Add Student" to create one.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for Add/Edit Student */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">{editing ? 'Edit Student' : 'Add Student'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Full Name *" className="input-luxury" value={form.studentName} onChange={e => setForm({...form, studentName: e.target.value})} required />
              <input type="email" placeholder="Email *" className="input-luxury" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              {!editing && (
                <input type="password" placeholder="Password *" className="input-luxury" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
              )}
              {editing && (
                <input type="password" placeholder="New password (leave blank to keep current)" className="input-luxury" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
              )}
              <select className="input-luxury" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
              <input type="text" placeholder="Class (e.g., Grade 10A) *" className="input-luxury" value={form.class} onChange={e => setForm({...form, class: e.target.value})} required />
              <textarea placeholder="Address" className="input-luxury" rows="2" value={form.address} onChange={e => setForm({...form, address: e.target.value})}></textarea>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary flex items-center gap-2"><Save size={18} /> {editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}