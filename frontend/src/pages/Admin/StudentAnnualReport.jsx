import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { Printer, Award } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentAnnualReport() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Session expired. Please login again.');
      return;
    }
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await API.get('/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(data);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to load students');
    }
  };

  const loadReport = async (studentId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data: marks } = await API.get(`/marks/student/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const student = students.find(s => s._id === studentId);
      if (!marks || marks.length === 0) {
        toast('No marks found for this student');
        setReportData(null);
        return;
      }
      const processed = processMarksData(marks, student);
      setReportData(processed);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to load report');
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const processMarksData = (marks, student) => {
    // Guard: ensure marks is an array and contains valid data
    if (!Array.isArray(marks) || marks.length === 0) {
      return createEmptyReport(student);
    }

    const subjectsMap = new Map();

    marks.forEach(m => {
      // Skip marks that are missing required fields
      if (!m.courseId || !m.courseId._id || !m.term || !m.assessmentType) {
        console.warn('Skipping invalid mark:', m);
        return;
      }

      const courseId = m.courseId._id;
      if (!subjectsMap.has(courseId)) {
        subjectsMap.set(courseId, {
          name: m.courseId.name || 'Unknown Subject',
          terms: {
            1: { CT: null, EX: null },
            2: { CT: null, EX: null },
            3: { CT: null, EX: null }
          }
        });
      }
      const subj = subjectsMap.get(courseId);
      const termNum = m.term;
      const type = m.assessmentType;
      if (subj.terms[termNum] && subj.terms[termNum][type] !== undefined) {
        subj.terms[termNum][type] = m.marks;
      }
    });

    if (subjectsMap.size === 0) {
      return createEmptyReport(student);
    }

    const getMaxPerTerm = (subjectName) => {
      const major = ['Mathematics', 'Physics', 'Computer Science'];
      if (major.includes(subjectName)) return { CT: 70, EX: 70, total: 140 };
      if (subjectName === 'Physical Education and Sports') return { CT: 20, EX: 20, total: 40 };
      if (subjectName === 'Religious Activities') return { CT: 20, EX: 20, total: 40 };
      return { CT: 30, EX: 30, total: 60 };
    };

    const subjectRows = [];
    let overallMaxAnnual = 0, overallTotalAnnual = 0;

    for (const [id, sub] of subjectsMap.entries()) {
      const max = getMaxPerTerm(sub.name);
      const termData = [];
      let annualTotal = 0;
      for (let t = 1; t <= 3; t++) {
        const ct = sub.terms[t].CT || 0;
        const ex = sub.terms[t].EX || 0;
        termData.push({ ct, ex, total: ct + ex });
        annualTotal += ct + ex;
      }
      const maxAnnual = max.total * 3;
      const percentage = (annualTotal / maxAnnual * 100).toFixed(1);
      overallMaxAnnual += maxAnnual;
      overallTotalAnnual += annualTotal;

      subjectRows.push({
        name: sub.name,
        maxCT: max.CT,
        maxEX: max.EX,
        maxTermTotal: max.total,
        term1: termData[0],
        term2: termData[1],
        term3: termData[2],
        annualTotal,
        maxAnnual,
        percentage
      });
    }

    const totalRow = {
      term1CT: subjectRows.reduce((s, r) => s + r.term1.ct, 0),
      term1EX: subjectRows.reduce((s, r) => s + r.term1.ex, 0),
      term2CT: subjectRows.reduce((s, r) => s + r.term2.ct, 0),
      term2EX: subjectRows.reduce((s, r) => s + r.term2.ex, 0),
      term3CT: subjectRows.reduce((s, r) => s + r.term3.ct, 0),
      term3EX: subjectRows.reduce((s, r) => s + r.term3.ex, 0),
      annualTotal: overallTotalAnnual,
      maxAnnual: overallMaxAnnual,
      percentage: overallMaxAnnual > 0 ? (overallTotalAnnual / overallMaxAnnual * 100).toFixed(1) : '0.0'
    };
    const ranks = { term1: '1/42', term2: '2/42', term3: '1/42', annual: '1/42' };
    return { student, subjectRows, totalRow, ranks, conduct: 'VERY GOOD' };
  };

  const createEmptyReport = (student) => ({
    student,
    subjectRows: [],
    totalRow: {
      term1CT: 0, term1EX: 0,
      term2CT: 0, term2EX: 0,
      term3CT: 0, term3EX: 0,
      annualTotal: 0, maxAnnual: 1, percentage: '0.0'
    },
    ranks: { term1: 'N/A', term2: 'N/A', term3: 'N/A', annual: 'N/A' },
    conduct: 'N/A'
  });

  const handleStudentChange = (e) => {
    const id = e.target.value;
    setSelectedStudentId(id);
    if (id) loadReport(id);
    else setReportData(null);
  };

  const handlePrint = () => {
    if (!reportData) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(getPrintHTML());
    printWindow.document.close();
    printWindow.print();
  };

  const getPrintHTML = () => {
    const { student, subjectRows, totalRow, ranks, conduct } = reportData;
    const coreSubjects = ['Mathematics', 'Physics', 'Computer Science', 'English', 'Entrepreneurship', 'General Studies and Communication Skill'];
    const electiveSubjects = ['Religious Activities', 'French', 'Kinyarwanda', 'Physical Education and Sports'];
    const coreRows = subjectRows.filter(r => coreSubjects.includes(r.name));
    const electiveRows = subjectRows.filter(r => electiveSubjects.includes(r.name));

    const renderRows = (rows) => rows.map(row => `
      <tr>
        <td style="text-align:left">${row.name}</td>
        <td>${row.maxCT}</td>
        <td>${row.maxEX}</td>
        <td>${row.maxTermTotal}</td>
        <td>${row.term1.ct}</td>
        <td>${row.term1.ex}</td>
        <td>${row.term1.total}</td>
        <td>${row.term2.ct}</td>
        <td>${row.term2.ex}</td>
        <td>${row.term2.total}</td>
        <td>${row.term3.ct}</td>
        <td>${row.term3.ex}</td>
        <td>${row.term3.total}</td>
        <td>${row.annualTotal}</td>
        <td>${row.maxAnnual}</td>
        <td>${row.percentage}%</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head><title>Annual Report - ${student.studentName}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
        body { font-family: 'Poppins', sans-serif; margin: 0; padding: 1.5rem; background: #fff; font-size: 11px; }
        .report-container { max-width: 1300px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 1.5rem; }
        .header h1 { margin: 0; font-size: 1.4rem; }
        .header h2 { margin: 0; font-size: 1.2rem; }
        .student-info { display: flex; justify-content: space-between; background: #f8f9fa; padding: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap; font-size: 0.9rem; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
        th, td { border: 1px solid #000; padding: 4px 6px; text-align: center; vertical-align: middle; }
        th { background: #f2f2f2; font-weight: 600; font-size: 0.8rem; }
        .section-title { background: #e0e0e0; font-weight: bold; text-align: left; }
        .total-row { background: #f0f0f0; font-weight: bold; }
        .conduct-row td:first-child { text-align: left; font-weight: bold; }
        .footer { margin-top: 1.5rem; display: flex; justify-content: space-between; }
        @media print { body { padding: 0; } .no-print { display: none; } }
      </style>
      </head>
      <body>
        <div class="report-container">
          <div class="header">
            <h1>REPUBLIC OF RWANDA</h1>
            <h2>MINISTRY OF EDUCATION</h2>
            <h3>COLLEGE SAINT ANDRE</h3>
            <p>collegesaintandre1@gmail.com | 0783714159</p>
            <h2>STUDENT ANNUAL REPORT</h2>
          </div>
          <div class="student-info">
            <div><strong>School Year:</strong> 2024-2025</div>
            <div><strong>Section:</strong> Mathematics - Physics - Computer Science</div>
            <div><strong>Class:</strong> ${student.class}</div>
            <div><strong>Student ID:</strong> ${student._id.slice(-6)}</div>
            <div><strong>Student Names:</strong> ${student.studentName}</div>
          </div>
          <table><thead><tr><th rowspan="2">BRANCHES</th><th colspan="3">Maxima</th><th colspan="3">1st Term</th><th colspan="3">2nd Term</th><th colspan="3">3rd Term</th><th rowspan="2">Annual Total</th><th rowspan="2">MAX</th><th rowspan="2">%</th></tr>
          <tr><th>CT</th><th>EX</th><th>TOT</th><th>CT</th><th>EX</th><th>TOT</th><th>CT</th><th>EX</th><th>TOT</th><th>CT</th><th>EX</th><th>TOT</th></tr>
          </thead>
          <tbody>
            <tr class="conduct-row"><td colspan="17" style="text-align:left">Conduct: ${conduct}</td></tr>
            <tr><td colspan="17" class="section-title">CORE SUBJECTS</td></tr>
            ${renderRows(coreRows)}
            <tr><td colspan="17" class="section-title">ELECTIVE SUBJECTS</td></tr>
            ${renderRows(electiveRows)}
            <tr class="total-row">
              <td style="text-align:left">TOTAL</td>
              <td colspan="2">${totalRow.term1CT + totalRow.term1EX}</td>
              <td></td>
              <td>${totalRow.term1CT}</td><td>${totalRow.term1EX}</td><td>${totalRow.term1CT + totalRow.term1EX}</td>
              <td>${totalRow.term2CT}</td><td>${totalRow.term2EX}</td><td>${totalRow.term2CT + totalRow.term2EX}</td>
              <td>${totalRow.term3CT}</td><td>${totalRow.term3EX}</td><td>${totalRow.term3CT + totalRow.term3EX}</td>
              <td>${totalRow.annualTotal}</td><td>${totalRow.maxAnnual}</td><td>${totalRow.percentage}%</td>
            </tr>
            <tr>
              <td colspan="4">Percentage</td>
              <td colspan="3">${((totalRow.term1CT + totalRow.term1EX) / (totalRow.maxAnnual/3) * 100).toFixed(2)}%</td>
              <td colspan="3">${((totalRow.term2CT + totalRow.term2EX) / (totalRow.maxAnnual/3) * 100).toFixed(2)}%</td>
              <td colspan="3">${((totalRow.term3CT + totalRow.term3EX) / (totalRow.maxAnnual/3) * 100).toFixed(2)}%</td>
              <td colspan="3">${totalRow.percentage}%</td>
            </tr>
            <tr>
              <td colspan="4">Rank</td>
              <td colspan="3">${ranks.term1}</td>
              <td colspan="3">${ranks.term2}</td>
              <td colspan="3">${ranks.term3}</td>
              <td colspan="3">${ranks.annual}</td>
            </tr>
          </tbody>
        </table>
          <div class="footer"><div>Class Teacher’s Signature: _________________</div><div>School Decision: Promoted</div><div>The School HeadMaster</div></div>
          <div style="margin-top:0.5rem;text-align:center;font-size:0.7rem;">Generated by EduManage System</div>
        </div>
      </body>
      </html>
    `;
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2"><Award className="text-purple-600" /> Student Annual Report</h2>
      </div>
      <div className="bg-white rounded-xl shadow-md p-5 mb-6">
        <label className="block text-sm font-medium mb-2">Select Student</label>
        <select className="input-luxury w-full md:w-96" value={selectedStudentId} onChange={handleStudentChange}>
          <option value="">-- Choose Student --</option>
          {students.map(s => <option key={s._id} value={s._id}>{s.studentName} - {s.class}</option>)}
        </select>
      </div>
      {selectedStudentId && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {loading ? <div className="p-8 text-center">Loading report...</div>
          : reportData ? (
            <>
              <div className="p-4 bg-gray-50 border-b flex justify-end">
                <button onClick={handlePrint} className="btn-secondary flex gap-2"><Printer size={18}/> Print Report</button>
              </div>
              <div className="p-4 overflow-x-auto" dangerouslySetInnerHTML={{ __html: getPrintHTML().match(/<body[^>]*>([\s\S]*)<\/body>/)[1] }} />
            </>
          ) : <div className="p-8 text-center text-amber-600">No marks available for this student.</div>}
        </div>
      )}
    </div>
  );
}