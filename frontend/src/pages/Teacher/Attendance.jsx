import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { CalendarCheck, UserCheck, AlertCircle, Trash2 } from 'lucide-react';

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [status, setStatus] = useState('present');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [absentList, setAbsentList] = useState([]);

  useEffect(() => {
    API.get('/students').then(res => setStudents(res.data));
  }, []);

  const fetchAbsentList = async () => {
    if (date) {
      try {
        const { data } = await API.get(`/attendance/absent?date=${date}`);
        setAbsentList(data);
      } catch {
        setAbsentList([]);
      }
    }
  };

  useEffect(() => {
    fetchAbsentList();
  }, [date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/attendance', { studentId: selectedStudent, date, status });
      toast.success('Attendance recorded');
      setSelectedStudent('');
      fetchAbsentList(); // refresh list
    } catch (err) {
      toast.error('Failed to record');
    }
  };

  const handleDeleteAbsent = async (attendanceId, studentName) => {
    if (!confirm(`Delete absence record for ${studentName}?`)) return;
    try {
      await API.delete(`/attendance/${attendanceId}`);
      toast.success('Removed from absent list');
      fetchAbsentList(); // update list
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><CalendarCheck className="text-purple-600" /> Mark Attendance</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)} className="input-luxury" required>
            <option value="">Select Student</option>
            {students.map(s => <option key={s._id} value={s._id}>{s.studentName} - {s.class}</option>)}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-luxury" required />
          <div className="flex gap-4">
            <label className="flex items-center gap-2"><input type="radio" value="present" checked={status === 'present'} onChange={() => setStatus('present')} /> Present</label>
            <label className="flex items-center gap-2"><input type="radio" value="absent" checked={status === 'absent'} onChange={() => setStatus('absent')} /> Absent</label>
          </div>
          <button type="submit" className="btn-primary w-full flex justify-center items-center gap-2"><UserCheck size={18} /> Submit Attendance</button>
        </form>

        {/* Absent students list with delete */}
        <div className="mt-8 pt-6 border-t">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-3"><AlertCircle className="text-red-500" /> Absent Students on {date}</h3>
          {absentList.length === 0 ? (
            <p className="text-gray-500">No absent students recorded.</p>
          ) : (
            <ul className="space-y-2">
              {absentList.map(s => (
                <li key={s._id} className="flex justify-between items-center bg-red-50 p-2 rounded">
                  <div>
                    <span className="font-medium">{s.studentName}</span>
                    <span className="text-sm text-gray-600 ml-2">{s.class}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteAbsent(s.attendanceId, s.studentName)}
                    className="text-red-600 hover:text-red-800"
                    title="Remove from absent list"
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}