import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, GraduationCap, LayoutDashboard, Search, Plus, Pencil, Trash2,
  Users, Wallet, MapPin, Mail, X, Check, ChevronDown, RefreshCw, UserRound,
} from 'lucide-react';
import api from './api';

const emptyForm = { name: '', email: '', course: '', city: '', fees: '' };
const courses = ['React JS', 'Next JS', 'MERN Stack', 'Python', 'Java', 'UI/UX Design'];
const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All courses');
  const [formError, setFormError] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/students');
      setStudents(response.data);
    } catch (err) {
      setError('Could not connect to the student API. Make sure JSON Server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStudents(); }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredStudents = useMemo(() => students.filter((student) => {
    const matchesSearch = `${student.name} ${student.email} ${student.city}`.toLowerCase().includes(search.toLowerCase().trim());
    const matchesCourse = courseFilter === 'All courses' || student.course === courseFilter;
    return matchesSearch && matchesCourse;
  }), [students, search, courseFilter]);

  const totalFees = students.reduce((sum, student) => sum + Number(student.fees || 0), 0);
  const courseCount = new Set(students.map((student) => student.course)).size;

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFormError('');
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clean = {
      name: form.name.trim(), email: form.email.trim(), course: form.course,
      city: form.city.trim(), fees: Number(form.fees),
    };
    if (!clean.name || !clean.email || !clean.course || !clean.city || form.fees === '') {
      setFormError('Please complete all fields.'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) {
      setFormError('Enter a valid email address.'); return;
    }
    if (!Number.isFinite(clean.fees) || clean.fees < 0) {
      setFormError('Fees must be a valid non-negative number.'); return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editingId !== null) {
        const response = await api.put(`/students/${editingId}`, clean);
        setStudents((current) => current.map((student) => student.id === editingId ? response.data : student));
        setNotice('Student details updated successfully.');
      } else {
        const response = await api.post('/students', clean);
        setStudents((current) => [...current, response.data]);
        setNotice('New student added successfully.');
      }
      resetForm();
    } catch (err) {
      setFormError('Unable to save student. Please check the API and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({ name: student.name, email: student.email, course: student.course, city: student.city, fees: String(student.fees) });
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Are you sure you want to delete ${student.name}?`)) return;
    try {
      await api.delete(`/students/${student.id}`);
      setStudents((current) => current.filter((item) => item.id !== student.id));
      if (editingId === student.id) resetForm();
      setNotice('Student removed successfully.');
    } catch (err) {
      setError('Could not delete this student. Please try again.');
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><GraduationCap size={22} /></div><span>Campus<span className="brand-light">Desk</span></span></div>
        <div className="side-label">WORKSPACE</div>
        <nav><a className="nav-link active" href="#overview"><LayoutDashboard size={18} /> Overview</a><a className="nav-link" href="#students"><Users size={18} /> Students <span className="nav-count">{students.length}</span></a></nav>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><BookOpen size={18} /></div><strong>Keep learning</strong><p>Small steps today, big achievements tomorrow.</p></div><div className="profile"><div className="avatar admin-avatar">A</div><div><strong>Admin Panel</strong><span>Administrator</span></div><ChevronDown size={16} className="profile-chevron" /></div></div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Students</strong></div><div className="topbar-right"><span className="status-dot" /> API workspace <div className="avatar top-avatar">A</div></div></header>
        <section className="page-heading"><div><div className="eyebrow">STUDENT DIRECTORY</div><h1>Student management</h1><p>Manage your students, courses and fee records in one place.</p></div><a className="primary-button heading-button" href="#student-form"><Plus size={17} /> Add student</a></section>

        <section className="stats-grid" aria-label="Student statistics">
          <article className="stat-card"><div className="stat-top"><span>Total students</span><span className="stat-icon violet"><Users size={19} /></span></div><div className="stat-value">{students.length.toString().padStart(2, '0')}</div><div className="stat-foot">Registered learners</div></article>
          <article className="stat-card"><div className="stat-top"><span>Courses offered</span><span className="stat-icon blue"><BookOpen size={19} /></span></div><div className="stat-value">{courseCount.toString().padStart(2, '0')}</div><div className="stat-foot">Unique active courses</div></article>
          <article className="stat-card"><div className="stat-top"><span>Total fee value</span><span className="stat-icon green"><Wallet size={19} /></span></div><div className="stat-value fee-value">{money(totalFees)}</div><div className="stat-foot">Across all student records</div></article>
        </section>

        <section className="content-grid">
          <section className="panel form-panel" id="student-form">
            <div className="panel-heading"><div><div className="panel-kicker">STUDENT DETAILS</div><h2>{editingId !== null ? 'Edit student' : 'Add a student'}</h2><p>{editingId !== null ? 'Update the information below.' : 'Fill in the details to create a new record.'}</p></div><div className="form-heading-icon"><UserRound size={20} /></div></div>
            <form onSubmit={handleSubmit} noValidate>
              <div className="field"><label htmlFor="name">Full name <span>*</span></label><input id="name" name="name" value={form.name} onChange={updateField} placeholder="e.g. Aarav Patil" autoComplete="name" /></div>
              <div className="field"><label htmlFor="email">Email address <span>*</span></label><div className="input-with-icon"><Mail size={16} /><input id="email" name="email" type="email" value={form.email} onChange={updateField} placeholder="student@example.com" autoComplete="email" /></div></div>
              <div className="field"><label htmlFor="course">Course <span>*</span></label><div className="select-wrap"><select id="course" name="course" value={form.course} onChange={updateField}><option value="">Select a course</option>{courses.map((course) => <option key={course} value={course}>{course}</option>)}</select><ChevronDown size={16} /></div></div>
              <div className="field"><label htmlFor="city">City <span>*</span></label><div className="input-with-icon"><MapPin size={16} /><input id="city" name="city" value={form.city} onChange={updateField} placeholder="e.g. Pune" /></div></div>
              <div className="field"><label htmlFor="fees">Course fees (₹) <span>*</span></label><input id="fees" name="fees" type="number" min="0" step="1" value={form.fees} onChange={updateField} placeholder="e.g. 15000" /></div>
              {formError && <div className="inline-error" role="alert">{formError}</div>}
              <div className="form-actions"><button className="primary-button submit-button" type="submit" disabled={saving}>{saving ? 'Saving...' : editingId !== null ? <><Check size={17} /> Update student</> : <><Plus size={17} /> Add student</>}</button>{editingId !== null && <button className="secondary-button" type="button" onClick={resetForm}><X size={16} /> Cancel</button>}</div>
            </form>
            <div className="form-note"><span>*</span> All fields are required.</div>
          </section>

          <section className="panel table-panel" id="students">
            <div className="table-heading"><div><div className="panel-kicker">YOUR RECORDS</div><h2>All students <span className="record-count">{students.length}</span></h2><p>A complete list of registered students.</p></div><button className="icon-button refresh-button" onClick={loadStudents} title="Refresh students" aria-label="Refresh students"><RefreshCw size={17} /></button></div>
            <div className="toolbar"><div className="search-box"><Search size={17} /><input aria-label="Search students" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or city..." /></div><div className="filter-wrap"><select aria-label="Filter by course" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}><option>All courses</option>{courses.map((course) => <option key={course}>{course}</option>)}</select><ChevronDown size={15} /></div></div>
            {error && <div className="error-banner" role="alert">{error} <button onClick={() => setError('')} aria-label="Dismiss error"><X size={15} /></button></div>}
            {loading ? <div className="loading-state"><span className="spinner" /> Loading students...</div> : filteredStudents.length === 0 ? <div className="empty-state"><div className="empty-icon"><Users size={23} /></div><strong>{students.length === 0 ? 'No students yet' : 'No matching students'}</strong><p>{students.length === 0 ? 'Add your first student using the form.' : 'Try changing your search or course filter.'}</p></div> : (
              <div className="table-scroll"><table><thead><tr><th>STUDENT</th><th>COURSE</th><th>CITY</th><th>FEES</th><th className="actions-head">ACTIONS</th></tr></thead><tbody>{filteredStudents.map((student, index) => <tr key={student.id}><td><div className="student-cell"><div className={`avatar student-avatar avatar-${index % 5}`}>{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div className="student-info"><strong>{student.name}</strong><span>{student.email}</span></div></div></td><td><span className="course-pill">{student.course}</span></td><td className="city-cell">{student.city}</td><td className="fees-cell">{money(student.fees)}</td><td><div className="row-actions"><button className="icon-button edit-button" onClick={() => handleEdit(student)} title={`Edit ${student.name}`} aria-label={`Edit ${student.name}`}><Pencil size={15} /></button><button className="icon-button delete-button" onClick={() => handleDelete(student)} title={`Delete ${student.name}`} aria-label={`Delete ${student.name}`}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>
            )}
            <div className="table-footer"><span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students</span><span className="footer-live"><span className="status-dot" /> Live data</span></div>
          </section>
        </section>
        <footer className="page-footer">© 2026 CampusDesk <span>Built with React, Axios & JSON Server</span></footer>
      </main>
      {notice && <div className="toast" role="status"><span><Check size={16} /></span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </div>
  );
}
