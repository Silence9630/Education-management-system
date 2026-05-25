import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { Printer } from 'lucide-react';

export default function MarksReport() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [marksData, setMarksData] = useState([]);

  useEffect(() => { API.get('/courses').then(res => setCourses(res.data)); }, []);
  const fetchReport = async () => {
    if (!selectedCourse) return;
    const { data } = await API.get(`/marks/course/${selectedCourse}`);
    setMarksData(data);
  };
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>Marks Report</title>
      <style>body{font-family:sans-serif;padding:2rem;} table{border-collapse:collapse;width:100%} th,td{border:1px solid #ddd;padding:8px;text-align:left} th{background:#f2f2f2}</style>
      </head><body><h1>Marks Report - ${courses.find(c=>c._id===selectedCourse)?.name}</h1>
      <table><thead><tr><th>Rank</th><th>Student Name</th><th>Class</th><th>Marks</th><th>Teacher</th></tr></thead><tbody>
      ${marksData.map((m, idx) => `<tr><td>${idx+1}</td><td>${m.studentId?.studentName}</td><td>${m.studentId?.class}</td><td>${m.marks}</td><td>${m.teacherId?.name}</td></tr>`).join('')}
      </tbody></table></body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Marks Report (Ranked)</h2>
      <div className="flex gap-4 mb-6">
        <select className="input-luxury" value={selectedCourse} onChange={e=>setSelectedCourse(e.target.value)}>
          <option value="">Select Course</option>
          {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <button className="btn-primary" onClick={fetchReport}>Show Report</button>
        {marksData.length > 0 && <button onClick={handlePrint} className="btn-secondary flex gap-2"><Printer size={18}/> Print</button>}
      </div>
      {marksData.length > 0 && (
        <table className="min-w-full bg-white border">
          <thead><tr><th>Rank</th><th>Student</th><th>Class</th><th>Marks</th><th>Teacher</th></tr></thead>
          <tbody>
            {marksData.map((m, idx) => (
              <tr key={m._id} className={idx === 0 ? 'bg-yellow-100' : ''}>
                <td className="border p-2">{idx+1}</td><td>{m.studentId?.studentName}</td><td>{m.studentId?.class}</td><td className="font-bold">{m.marks}</td><td>{m.teacherId?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}