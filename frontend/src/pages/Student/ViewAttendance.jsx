import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { CalendarCheck } from 'lucide-react';

export default function ViewAttendance() {
  const [attendance, setAttendance] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetch = async () => {
      const students = await API.get('/students');
      const student = students.data.find(s => s.userId?.email === user.email);
      if (student) {
        const { data } = await API.get(`/attendance?studentId=${student._id}`);
        setAttendance(data);
      }
    };
    fetch();
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-6"><h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><CalendarCheck className="text-blue-600" /> My Attendance</h2>{attendance.length === 0 ? <p>No attendance records.</p> : <div className="space-y-2">{attendance.map(a => (<div key={a._id} className="flex justify-between border-b py-2"><span>{new Date(a.date).toLocaleDateString()}</span><span className={a.status === 'present' ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>{a.status}</span></div>))}</div>}</div>
    </div>
  );
}