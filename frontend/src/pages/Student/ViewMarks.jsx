import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { FileSpreadsheet, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ViewMarks() {
  const { user } = useAuth();
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentInfo, setStudentInfo] = useState(null);
  const [openCourses, setOpenCourses] = useState({});

  useEffect(() => {
    if (user) {
      fetchStudentAndMarks();
    }
  }, [user]);

  const fetchStudentAndMarks = async () => {
    try {
      const studentsRes = await API.get('/students');
      const student = studentsRes.data.find(s => s.userId?.email === user.email);
      if (!student) {
        toast.error('Student profile not found');
        setLoading(false);
        return;
      }
      setStudentInfo(student);
      const marksRes = await API.get(`/marks/student/${student._id}`);
      setMarks(marksRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load marks');
    } finally {
      setLoading(false);
    }
  };

  const toggleCourse = (courseName) => {
    setOpenCourses(prev => ({ ...prev, [courseName]: !prev[courseName] }));
  };

  // Group marks by course
  const grouped = marks.reduce((acc, mark) => {
    const courseName = mark.courseId.name;
    if (!acc[courseName]) acc[courseName] = [];
    acc[courseName].push(mark);
    return acc;
  }, {});

  if (loading) return <div className="p-8 text-center">Loading your marks...</div>;
  if (marks.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FileSpreadsheet className="mx-auto text-gray-400 mb-3" size={48} />
          <h2 className="text-xl font-semibold mb-2">No Marks Yet</h2>
          <p className="text-gray-500">Your marks will appear here once teachers enter them.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <FileSpreadsheet className="text-green-600" /> My Marks
        </h2>
        <p className="text-gray-500 mb-6">
          Student: {studentInfo?.studentName} | Class: {studentInfo?.class}
        </p>

        {Object.entries(grouped).map(([courseName, courseMarks]) => {
          const isOpen = openCourses[courseName] ?? true;
          return (
            <div key={courseName} className="mb-4 border rounded-xl overflow-hidden">
              <button
                onClick={() => toggleCourse(courseName)}
                className="w-full flex justify-between items-center bg-gray-100 px-4 py-3 font-semibold hover:bg-gray-200 transition"
              >
                <span className="flex items-center gap-2">
                  <BookOpen size={18} className="text-purple-600" />
                  {courseName}
                </span>
                {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {isOpen && (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Term</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Assessment</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Marks</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {courseMarks.map((mark, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2">{mark.term}{mark.term === 1 ? 'st' : mark.term === 2 ? 'nd' : 'rd'} Term</td>
                        <td className="px-4 py-2">{mark.assessmentType === 'CT' ? 'Continuous Assessment' : 'Exam'}</td>
                        <td className="px-4 py-2 font-bold text-purple-600">{mark.marks}</td>
                        <td className="px-4 py-2 text-gray-600">{mark.teacherId?.name || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}