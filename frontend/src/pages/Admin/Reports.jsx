import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { BarChart3, Users, BookOpen, CalendarCheck, Award } from 'lucide-react';

export default function Reports() {
  const [stats, setStats] = useState({ students: 0, teachers: 0, courses: 0, attendance: 0, marks: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const students = await API.get('/students');
      const teachers = await API.get('/users');
      const courses = await API.get('/courses');
      const attendance = await API.get('/attendance');
      const marks = await API.get('/marks');
      setStats({
        students: students.data.length,
        teachers: teachers.data.length,
        courses: courses.data.length,
        attendance: attendance.data.length,
        marks: marks.data.length,
      });
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Students', value: stats.students, icon: Users, color: 'from-green-500 to-teal-500' },
    { title: 'Total Teachers', value: stats.teachers, icon: Users, color: 'from-blue-500 to-cyan-500' },
    { title: 'Total Courses', value: stats.courses, icon: BookOpen, color: 'from-purple-500 to-indigo-500' },
    { title: 'Attendance Records', value: stats.attendance, icon: CalendarCheck, color: 'from-orange-500 to-red-500' },
    { title: 'Marks Records', value: stats.marks, icon: Award, color: 'from-pink-500 to-rose-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8"><h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2"><BarChart3 /> Academic Reports</h1></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${card.color} text-white shadow-lg`}><card.icon size={28} /></div>
            <h3 className="mt-4 text-2xl font-bold text-gray-800">{card.value}</h3>
            <p className="text-gray-500">{card.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}