import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { Award, Filter, Edit2, Trash2, Save, X } from 'lucide-react';

export default function TeacherMarks() {
  const [marks, setMarks] = useState([]);
  const [filteredMarks, setFilteredMarks] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingMark, setEditingMark] = useState(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    fetchMarks();
  }, []);

  const fetchMarks = async () => {
    try {
      const { data } = await API.get('/marks/my-marks');
      setMarks(data);
      setFilteredMarks(data);
      const uniqueCourses = [...new Map(data.map(m => [m.courseId._id, { id: m.courseId._id, name: m.courseId.name }])).values()];
      setCourses(uniqueCourses);
    } catch (err) {
      toast.error('Failed to load marks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCourse === 'all') {
      setFilteredMarks(marks);
    } else {
      setFilteredMarks(marks.filter(m => m.courseId._id === selectedCourse));
    }
  }, [selectedCourse, marks]);

  const handleEdit = (mark) => {
    setEditingMark(mark);
    setEditValue(mark.marks);
  };

  const handleUpdate = async () => {
    try {
      await API.put(`/marks/${editingMark._id}`, { marks: editValue });
      toast.success('Mark updated');
      setEditingMark(null);
      fetchMarks(); // refresh list
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this mark permanently?')) {
      try {
        await API.delete(`/marks/${id}`);
        toast.success('Mark deleted');
        fetchMarks();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Delete failed');
      }
    }
  };

  if (loading) return <div className="p-8 text-center">Loading marks...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Award className="text-purple-600" /> My Assigned Marks (CRUD)
      </h2>

      {/* Filter */}
      <div className="flex items-center gap-4 mb-6">
        <Filter size={20} className="text-gray-500" />
        <select
          className="input-luxury w-64"
          value={selectedCourse}
          onChange={e => setSelectedCourse(e.target.value)}
        >
          <option value="all">All Courses</option>
          {courses.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Marks table with actions */}
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marks</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredMarks.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">No marks found.</td>
              </tr>
            ) : (
              filteredMarks.map((mark, idx) => (
                <tr key={mark._id} className={idx === 0 ? 'bg-yellow-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{idx + 1}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{mark.studentId?.studentName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{mark.studentId?.class}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{mark.courseId?.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-bold text-purple-600">{mark.marks}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                    <button onClick={() => handleEdit(mark)} className="text-indigo-600 hover:text-indigo-900">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => handleDelete(mark._id)} className="text-red-600 hover:text-red-900">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingMark && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Edit Marks</h3>
              <button onClick={() => setEditingMark(null)}><X size={24} /></button>
            </div>
            <p className="mb-2">Student: <strong>{editingMark.studentId?.studentName}</strong> | Course: {editingMark.courseId?.name}</p>
            <input
              type="number"
              className="input-luxury"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              min="0"
              max="100"
              required
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setEditingMark(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleUpdate} className="btn-primary flex gap-2"><Save size={18}/> Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}