import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { UserCircle, Mail, GraduationCap, MapPin } from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetch = async () => {
      const students = await API.get('/students');
      const student = students.data.find(s => s.userId?.email === user.email);
      setProfile(student);
    };
    fetch();
  }, [user]);

  if (!profile) return <div className="p-8 text-center">Loading profile...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8"><div className="flex items-center gap-4 mb-6"><div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 rounded-full"><UserCircle size={48} className="text-white" /></div><div><h2 className="text-2xl font-bold">{profile.studentName}</h2><p className="text-gray-500 capitalize">{user.role}</p></div></div>
      <div className="space-y-3"><div className="flex items-center gap-3"><Mail size={18} className="text-gray-500" /><span>{user.email}</span></div><div className="flex items-center gap-3"><GraduationCap size={18} className="text-gray-500" /><span>Class: {profile.class}</span></div><div className="flex items-center gap-3"><UserCircle size={18} className="text-gray-500" /><span>Gender: {profile.gender}</span></div><div className="flex items-center gap-3"><MapPin size={18} className="text-gray-500" /><span>Address: {profile.address}</span></div></div></div>
    </div>
  );
}