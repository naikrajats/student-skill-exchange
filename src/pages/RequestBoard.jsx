import React, { useState, useEffect } from 'react';
import { PlusCircle, MessageSquare, MessageCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RequestBoard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  // New Request Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/requests', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handlePostRequest = async (e) => {
    e.preventDefault();
    if (!title || !description) return;

    try {
      const res = await fetch('http://localhost:5000/api/requests', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ title, description, tags })
      });
      if (res.ok) {
        setShowModal(false);
        setTitle('');
        setDescription('');
        setTags([]);
        fetchRequests(); // Refresh
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container" style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2>Help Request Board</h2>
          <p style={{ color: 'var(--text-muted)' }}>Post requests for help or find peers to collaborate with.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <PlusCircle size={18} /> New Request
        </button>
      </div>

      {loading ? <div style={{ textAlign: 'center' }}>Loading...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {requests.map(req => (
            <div key={req._id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>{req.title}</h3>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>• {new Date(req.createdAt).toLocaleDateString()}</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '12px', maxWidth: '800px' }}>{req.description}</p>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{req.userId?.name || 'Anonymous'}</span>
                  <span style={{ color: 'var(--border-color)' }}>|</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {req.tags.map(tag => (
                      <span key={tag} className="skill-pill" style={{ background: 'var(--surface-light)', color: 'var(--text-main)' }}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
              {req.userId?._id && req.userId._id !== currentUser._id && (
                <button className="btn btn-primary" onClick={() => navigate('/chat')} style={{ padding: '10px 18px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MessageCircle size={16} /> Chat
                </button>
              )}
            </div>
          ))}
          {requests.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No requests posted yet.</div>
          )}
        </div>
      )}

      {/* Modal for New Request */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '500px', background: 'var(--bg-color)' }}>
            <h3 style={{ marginBottom: '20px' }}>Post a New Request</h3>
            <form onSubmit={handlePostRequest} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Title</label>
                <input type="text" required className="input-field" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Need help with React hooks" />
              </div>
              <div>
                <label style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Description</label>
                <textarea required className="input-field" style={{ minHeight: '100px' }} value={description} onChange={e => setDescription(e.target.value)} placeholder="Explain what you need help with..."></textarea>
              </div>
              <div>
                <label style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Tags (Optional)</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="text" className="input-field" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag())} placeholder="e.g. React" />
                  <button type="button" onClick={handleAddTag} className="btn btn-ghost">Add</button>
                </div>
                <div style={{ display: 'flex', gap: '5px', marginTop: '10px', flexWrap: 'wrap' }}>
                  {tags.map((t, idx) => (
                    <span key={idx} className="skill-pill pill-offer" style={{ fontSize: '11px' }}>
                      {t} <span style={{ marginLeft: '5px', cursor: 'pointer' }} onClick={() => setTags(tags.filter(tag => tag !== t))}>×</span>
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Post Request</button>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
