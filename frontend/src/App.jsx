import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';
import { PrivateRoute } from './components/PrivateRoute';
import { RoleRoute } from './components/RoleRoute';
// Admin
import ManageTeachers from './pages/Admin/ManageTeachers';
import ManageStudents from './pages/Admin/ManageStudents';
import ManageCourses from './pages/Admin/ManageCourses';
import Reports from './pages/Admin/Reports';
import AssignCourses from './pages/Admin/AssignCourses';
import MarksReport from './pages/Admin/MarksReport'; 
import StudentAnnualReport from './pages/Admin/StudentAnnualReport';

// Teacher
import Attendance from './pages/Teacher/Attendance';
import EnterMarks from './pages/Teacher/EnterMarks';
import ViewStudents from './pages/Teacher/ViewStudents';
import TeacherMarks from './pages/Teacher/TeacherMarks';

// Student
import ViewMarks from './pages/Student/ViewMarks';
import ViewAttendance from './pages/Student/ViewAttendance';
import Profile from './pages/Student/Profile';


function App() {
  const { user } = useAuth();
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3000, style: { background: '#333', color: '#fff' } }} />
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        {/* Admin */}
        <Route path="/admin/teachers" element={<RoleRoute allowedRoles={['admin']}><ManageTeachers /></RoleRoute>} />
        <Route path="/admin/students" element={<RoleRoute allowedRoles={['admin']}><ManageStudents /></RoleRoute>} />
        <Route path="/admin/courses" element={<RoleRoute allowedRoles={['admin']}><ManageCourses /></RoleRoute>} />
        <Route path="/admin/reports" element={<RoleRoute allowedRoles={['admin']}><Reports /></RoleRoute>} />
        <Route path="/admin/assign-courses" element={<RoleRoute allowedRoles={['admin']}><AssignCourses /></RoleRoute>} />
        <Route path="/admin/marks-report" element={<RoleRoute allowedRoles={['admin']}><MarksReport /></RoleRoute>} />
        <Route path="/admin/student-annual-report" element={<RoleRoute allowedRoles={['admin']}><StudentAnnualReport /></RoleRoute>} />
        {/* Teacher */}
        <Route path="/teacher/attendance" element={<RoleRoute allowedRoles={['teacher']}><Attendance /></RoleRoute>} />
        <Route path="/teacher/marks" element={<RoleRoute allowedRoles={['teacher']}><EnterMarks /></RoleRoute>} />
        <Route path="/teacher/students" element={<RoleRoute allowedRoles={['teacher']}><ViewStudents /></RoleRoute>} />
       <Route path="/teacher/my-marks" element={<RoleRoute allowedRoles={['teacher']}><TeacherMarks /></RoleRoute>} />
        {/* Student */}
        <Route path="/student/marks" element={<RoleRoute allowedRoles={['student']}><ViewMarks /></RoleRoute>} />
        <Route path="/student/attendance" element={<RoleRoute allowedRoles={['student']}><ViewAttendance /></RoleRoute>} />
        <Route path="/student/profile" element={<RoleRoute allowedRoles={['student']}><Profile /></RoleRoute>} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </>
  );
}
export default App;