import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Users, BookOpen, ClipboardList, BarChart3, UserCheck, CalendarCheck, Award, UserCircle, FileSpreadsheet } from 'lucide-react';

const roleCards = {
  admin: [
    { title: 'Manage Teachers', icon: Users, path: '/admin/teachers', color: 'from-blue-500 to-cyan-500' },
    { title: 'Manage Students', icon: UserCheck, path: '/admin/students', color: 'from-green-500 to-emerald-500' },
    { title: 'Manage Courses', icon: BookOpen, path: '/admin/courses', color: 'from-purple-500 to-indigo-500' },
    { title: 'View Reports', icon: BarChart3, path: '/admin/reports', color: 'from-orange-500 to-red-500' },
  ],
  teacher: [
    { title: 'Record Attendance', icon: CalendarCheck, path: '/teacher/attendance', color: 'from-teal-500 to-blue-500' },
    { title: 'Enter Marks', icon: Award, path: '/teacher/marks', color: 'from-yellow-500 to-amber-500' },
    { title: 'View Students', icon: Users, path: '/teacher/students', color: 'from-indigo-500 to-purple-500' },
  ],
  student: [
    { title: 'My Marks', icon: FileSpreadsheet, path: '/student/marks', color: 'from-green-500 to-teal-500' },
    { title: 'My Attendance', icon: ClipboardList, path: '/student/attendance', color: 'from-blue-500 to-cyan-500' },
    { title: 'My Profile', icon: UserCircle, path: '/student/profile', color: 'from-pink-500 to-rose-500' },
  ],
};

export default function Dashboard() {
  const { user } = useAuth();
  const cards = roleCards[user?.role] || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {user?.name}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, idx) => (
          <Link key={idx} to={card.path} className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
            <div className={`absolute inset-0 bg-gradient-to-r ${card.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
            <div className="p-6">
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${card.color} text-white shadow-lg`}>
                <card.icon size={28} />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-gray-800">{card.title}</h3>
              <p className="mt-2 text-gray-500">Manage and view details</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}