import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  UserPlus, 
  PhoneCall, 
  CheckCircle, 
  MoreHorizontal, 
  X, 
  MessageSquare,
  Mail,
  Calendar,
  ChevronRight
} from 'lucide-react';
import './styles/variables.css';
import './styles/App.css';

const API_URL = 'http://localhost:5005/api/leads';

function App() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await axios.get(API_URL);
      setLeads(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`${API_URL}/${id}/status`, { status });
      fetchLeads();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    try {
      await axios.post(`${API_URL}/${selectedLead._id}/notes`, { text: newNote });
      setNewNote('');
      const updatedLeads = leads.map(l => {
        if (l._id === selectedLead._id) {
          return { ...l, notes: [...l.notes, { text: newNote, createdAt: new Date() }] };
        }
        return l;
      });
      setLeads(updatedLeads);
      setSelectedLead({ ...selectedLead, notes: [...selectedLead.notes, { text: newNote, createdAt: new Date() }] });
    } catch (err) {
      console.error('Error adding note:', err);
    }
  };

  const openDetails = (lead) => {
    if (!lead) return;
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const stats = {
    total: Array.isArray(leads) ? leads.length : 0,
    new: Array.isArray(leads) ? leads.filter(l => l.status === 'New').length : 0,
    contacted: Array.isArray(leads) ? leads.filter(l => l.status === 'Contacted').length : 0,
    converted: Array.isArray(leads) ? leads.filter(l => l.status === 'Converted').length : 0,
  };

  return (
    <div className="app-container">
      <header className="dashboard-header">
        <div className="title-section">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            LeadFlow CRM
          </motion.h1>
          <p>Manage your client leads efficiently</p>
        </div>
        <button className="btn-primary" onClick={() => {/* Add lead logic */}}>
          <UserPlus size={18} style={{ marginRight: '8px' }} />
          New Lead
        </button>
      </header>

      <div className="stats-grid">
        <StatCard icon={<Users />} label="Total Leads" value={stats.total} color="var(--accent-primary)" />
        <StatCard icon={<Mail />} label="New" value={stats.new} color="var(--accent-primary)" />
        <StatCard icon={<PhoneCall />} label="Contacted" value={stats.contacted} color="var(--accent-secondary)" />
        <StatCard icon={<CheckCircle />} label="Converted" value={stats.converted} color="var(--accent-success)" />
      </div>

      <motion.div 
        className="glass-card table-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading leads...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>SOURCE</th>
                <th>STATUS</th>
                <th>DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(leads) && leads.map((lead) => (
                <tr key={lead._id || Math.random()}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{lead.name}</div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{lead.email}</td>
                  <td>{lead.source}</td>
                  <td>
                    <span className={`status-badge status-${(lead.status || 'new').toLowerCase()}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <select 
                        value={lead.status}
                        onChange={(e) => updateStatus(lead._id, e.target.value)}
                        className="status-select"
                        style={{ padding: '0.2rem', fontSize: '0.8rem', background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', color: 'white', borderRadius: '4px' }}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Converted">Converted</option>
                      </select>
                      <button className="action-btn" onClick={() => openDetails(lead)}>
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>

      <AnimatePresence>
        {isModalOpen && selectedLead && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <motion.div 
              className="glass-card modal-content"
              onClick={e => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <h2>Lead Details</h2>
                <button className="action-btn" onClick={() => setIsModalOpen(false)}>
                  <X />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <div>
                  <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>NAME</label>
                  <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{selectedLead.name}</p>
                </div>
                <div>
                  <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>EMAIL</label>
                  <p>{selectedLead.email}</p>
                </div>
                <div>
                  <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>SOURCE</label>
                  <p>{selectedLead.source}</p>
                </div>
                <div>
                  <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>STATUS</label>
                  <p>{selectedLead.status}</p>
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '1.5rem 0' }} />

              <h3>Notes & Follow-ups</h3>
              <div style={{ margin: '1rem 0', maxHeight: '200px', overflowY: 'auto' }}>
                {!selectedLead.notes || selectedLead.notes.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No notes yet.</p>
                ) : (
                  selectedLead.notes.map((note, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', marginBottom: '0.5rem' }}>
                      <p>{note.text}</p>
                      <small style={{ color: 'var(--text-muted)' }}>{new Date(note.createdAt).toLocaleString()}</small>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={addNote} style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  placeholder="Add a follow-up note..." 
                  style={{ flex: 1 }}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <button type="submit" className="btn-primary" style={{ padding: '0.8rem' }}>
                  <MessageSquare size={18} />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <motion.div 
      className="glass-card stat-card"
      whileHover={{ y: -5 }}
    >
      <div style={{ color, marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>
        {React.cloneElement(icon, { size: 24 })}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </motion.div>
  );
}

export default App;
