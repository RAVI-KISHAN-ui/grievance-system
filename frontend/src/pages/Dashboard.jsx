import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API = 'https://grievance-system-tgau.onrender.com';

export default function Dashboard() {
  const [grievances, setGrievances] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: 'Academic' });
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!token) { navigate('/'); return; }
    fetchGrievances();
  }, []);

  const fetchGrievances = async (q = '') => {
    const res = await axios.get(`${API}/grievances${q ? `?title=${q}` : ''}`, { headers });
    setGrievances(res.data);
  };

  const handleSubmit = async () => {
    if (editId) {
      await axios.put(`${API}/grievances/${editId}`, form, { headers });
      setEditId(null);
    } else {
      await axios.post(`${API}/grievances`, form, { headers });
    }
    setForm({ title: '', description: '', category: 'Academic' });
    fetchGrievances();
  };

  const handleDelete = async (id) => {
    await axios.delete(`${API}/grievances/${id}`, { headers });
    fetchGrievances();
  };

  const handleEdit = (g) => {
    setEditId(g._id);
    setForm({ title: g.title, description: g.description, category: g.category });
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div style={{ maxWidth: 700, margin: '30px auto', padding: 20 }}>
      <h2>Welcome, {localStorage.getItem('name')}! <button onClick={handleLogout}>Logout</button></h2>

      <h3>{editId ? 'Edit Grievance' : 'Submit Grievance'}</h3>
      <input value={form.title} placeholder="Title" onChange={e => setForm({...form, title: e.target.value})} /><br/>
      <textarea value={form.description} placeholder="Description" onChange={e => setForm({...form, description: e.target.value})} /><br/>
      <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
        {['Academic','Hostel','Transport','Other'].map(c => <option key={c}>{c}</option>)}
      </select><br/>
      <button onClick={handleSubmit}>{editId ? 'Update' : 'Submit'}</button>

      <h3>Search</h3>
      <input value={search} placeholder="Search by title..." onChange={e => { setSearch(e.target.value); fetchGrievances(e.target.value); }} />

      <h3>My Grievances</h3>
      {grievances.map(g => (
        <div key={g._id} style={{ border: '1px solid #ccc', padding: 10, marginBottom: 10 }}>
          <b>{g.title}</b> — {g.category} — <i>{g.status}</i><br/>
          {g.description}<br/>
          <button onClick={() => handleEdit(g)}>Edit</button>{' '}
          <button onClick={() => handleDelete(g._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}