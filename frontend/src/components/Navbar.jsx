import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, User, GraduationCap, LayoutDashboard, 
  Users, BookOpen, CalendarCheck, Award, FileSpreadsheet, 
  UserCircle, ClipboardList, BarChart3, Menu, X, Link2
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  // Navigation links based on role
  const navLinks = {
    admin: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Teachers', path: '/admin/teachers', icon: Users },
      { name: 'Students', path: '/admin/students', icon: UserCircle },
      { name: 'Courses', path: '/admin/courses', icon: BookOpen },
      { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
      { name: 'Assign Courses', path: '/admin/assign-courses', icon: Link2 },
      { name: 'Marks Report', path: '/admin/marks-report', icon: BarChart3 },
      { name: 'Annual Report', path: '/admin/student-annual-report', icon: Award }
    ],
    teacher: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Students', path: '/teacher/students', icon: Users },
      { name: 'Attendance', path: '/teacher/attendance', icon: CalendarCheck },
      { name: 'Enter Marks', path: '/teacher/marks', icon: Award },
      { name: 'My Marks', path: '/teacher/my-marks', icon: FileSpreadsheet }
    ],
    student: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'My Marks', path: '/student/marks', icon: FileSpreadsheet },
      { name: 'My Attendance', path: '/student/attendance', icon: ClipboardList },
      { name: 'My Profile', path: '/student/profile', icon: UserCircle },
    ],
  };

  const links = navLinks[user.role] || [];

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-white/80 backdrop-blur-sm shadow-sm'
    } border-b border-gray-100`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo */}
          <Link 
            to="/dashboard" 
            className="flex items-center space-x-1 sm:space-x-2 group"
          >
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-1 sm:p-1.5 rounded-xl shadow-md group-hover:shadow-lg transition">
              <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <span className="font-bold text-base sm:text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              EduManage
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {links.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center space-x-1 lg:space-x-2 px-2 lg:px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-all duration-200 ${
                  isActive(link.path)
                    ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-purple-700 shadow-sm'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-purple-600'
                }`}
              >
                <link.icon size={16} className={isActive(link.path) ? 'text-purple-600' : ''} />
                <span className="hidden lg:inline">{link.name}</span>
                <span className="lg:hidden">{link.name.slice(0, 8)}</span>
              </Link>
            ))}
          </div>

          {/* User menu */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Desktop user info (hidden on smaller tablets) */}
            <div className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-gray-50 to-gray-100 px-2 sm:px-3 py-1.5 rounded-full border border-gray-200 shadow-sm">
              <div className="bg-purple-100 p-0.5 rounded-full">
                <User size={12} className="text-purple-600" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-gray-700 capitalize hidden xs:inline">
                {user.name.split(' ')[0]}
              </span>
              <span className="text-xs text-gray-500 bg-white px-1.5 py-0.5 rounded-full hidden sm:inline">
                {user.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 px-2 sm:px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-200"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline text-xs sm:text-sm font-medium">Logout</span>
            </button>
            {/* Mobile menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer (improved for all screen sizes) */}
        <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? 'max-h-[calc(100vh-56px)] opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="py-2 space-y-0.5 border-t border-gray-100">
            {links.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive(link.path)
                    ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-purple-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <link.icon size={20} />
                <span className="font-medium">{link.name}</span>
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-gray-100">
              <div className="px-4 py-1 text-xs text-gray-500">Logged in as</div>
              <div className="flex items-center justify-between px-4 py-2">
                <div className="flex items-center space-x-3">
                  <div className="bg-purple-100 p-1 rounded-full">
                    <User size={18} className="text-purple-600" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-700">{user.name}</span>
                    <span className="text-xs text-gray-500">{user.email}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-red-600 text-sm font-medium"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}