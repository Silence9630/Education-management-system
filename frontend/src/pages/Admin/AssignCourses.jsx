import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { Link2, Trash2, CheckSquare } from 'lucide-react';

export default function AssignCourses() {
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [selectedCourses, setSelectedCourses] = useState([]); // array of course IDs
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTeachers();
    fetchCourses();
  }, []);

  useEffect(() => {
    if (teachers.length > 0) fetchAllAssignments();
  }, [teachers]);

  const fetchTeachers = async () => {
    const { data } = await API.get('/users');
    setTeachers(data);
  };
  const fetchCourses = async () => {
    const { data } = await API.get('/courses');
    setCourses(data);
  };
  const fetchAllAssignments = async () => {
    const all = [];
    for (let teacher of teachers) {
      const res = await API.get(`/assignments/teacher/${teacher._id}`);
      const teacherCourses = res.data.map(c => ({
        teacherId: teacher._id,
        teacherName: teacher.name,
        courseId: c._id,
        courseName: c.name
      }));
      all.push(...teacherCourses);
    }
    setAssignments(all);
  };

  const handleAssignMultiple = async () => {
    if (!selectedTeacher) return toast.error('Select a teacher first');
    if (selectedCourses.length === 0) return toast.error('Select at least one course');

    setLoading(true);
    let successCount = 0;
    for (let courseId of selectedCourses) {
      try {
        await API.post('/assignments', { teacherId: selectedTeacher, courseId });
        successCount++;
      } catch (err) {
        // if already assigned, skip or show warning once
        if (err.response?.data?.message !== 'Course already assigned to this teacher') {
          toast.error(`Failed to assign course ${courseId}`);
        }
      }
    }
    toast.success(`${successCount} course(s) assigned successfully`);
    await fetchAllAssignments();
    setSelectedCourses([]); // clear selection
    setLoading(false);
  };

  const handleRemove = async (teacherId, courseId) => {
    await API.delete('/assignments', { data: { teacherId, courseId } });
    toast.success('Removed');
    fetchAllAssignments();
  };

  const handleCourseToggle = (courseId) => {
    setSelectedCourses(prev =>
      prev.includes(courseId)
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Assign Multiple Courses to a Teacher</h2>

      {/* Teacher selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Select Teacher</label>
        <select
          className="input-luxury"
          value={selectedTeacher}
          onChange={e => setSelectedTeacher(e.target.value)}
        >
          <option value="">-- Choose Teacher --</option>
          {teachers.map(t => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </select>
      </div>

      {/* Course multi‑select */}
      {selectedTeacher && (
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Select Courses (multiple)</label>
          <div className="border rounded-xl p-3 max-h-60 overflow-y-auto bg-white">
            {courses.map(course => (
              <label key={course._id} className="flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCourses.includes(course._id)}
                  onChange={() => handleCourseToggle(course._id)}
                  className="w-4 h-4"
                />
                <span>{course.name} ({course.code})</span>
              </label>
            ))}
          </div>
          <button
            className="btn-primary flex items-center gap-2 mt-4"
            onClick={handleAssignMultiple}
            disabled={loading}
          >
            <CheckSquare size={18} />
            {loading ? 'Assigning...' : `Assign ${selectedCourses.length} Course(s)`}
          </button>
        </div>
      )}

      {/* Current assignments grouped by teacher */}
      <h3 className="text-xl font-semibold mt-8 mb-3">Current Assignments</h3>
      {teachers.map(teacher => {
        const teacherAssignments = assignments.filter(a => a.teacherId === teacher._id);
        if (teacherAssignments.length === 0) return null;
        return (
          <div key={teacher._id} className="mb-4 border rounded-lg p-3 bg-gray-50">
            <div className="font-bold text-lg mb-2">{teacher.name}</div>
            <div className="space-y-1">
              {teacherAssignments.map((a, idx) => (
                <div key={idx} className="flex justify-between items-center bg-white p-2 rounded">
                  <span>{a.courseName}</span>
                  <button
                    onClick={() => handleRemove(a.teacherId, a.courseId)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      {assignments.length === 0 && <p className="text-gray-500">No assignments yet.</p>}
    </div>
  );
}