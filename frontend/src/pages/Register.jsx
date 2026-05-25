import { useState } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' });
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', form);
      toast.success('User created! Now login.');
    } catch (err) {
      toast.error(err.response?.data?.message);
    }
  };
  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white rounded-2xl shadow">
      <h2 className="text-2xl font-bold mb-4">Create Admin</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" placeholder="Name" className="input-luxury" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        <input type="email" placeholder="Email" className="input-luxury" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
        <input type="password" placeholder="Password" className="input-luxury" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
        <button type="submit" className="btn-primary w-full">Register</button>
      </form>
    </div>
  );
}