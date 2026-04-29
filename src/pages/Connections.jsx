import React, { useState, useEffect } from 'react';
import { Check, X, Link as LinkIcon, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Connections() {
  const [activeTab, setActiveTab] = useState('pending');
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/connections', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setConnections(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/connections/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchConnections();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter connections based on active tab
  const filtered = connections.filter(c => {
    if (activeTab === 'pending') return c.status === 'pending';
    if (activeTab === 'active') return c.status === 'accepted';
    return false;
  });

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(124, 106, 247, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
          <LinkIcon size={24} />
        </div>
        <div>
          <h2 style={{ margin: 0 }}>My Connections</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Manage your peer network</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', borderBottom: '1px solid var(--border-color)' }}>
        <button
          style={{ padding: '10px 20px', borderBottom: activeTab === 'pending' ? '2px solid var(--primary)' : 'none', borderRadius: '0', background: 'transparent', color: activeTab === 'pending' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer', border: 'none', fontWeight: activeTab === 'pending' ? '700' : '400' }}
          onClick={() => setActiveTab('pending')}
        >
          Pending Requests
        </button>
        <button
          style={{ padding: '10px 20px', borderBottom: activeTab === 'active' ? '2px solid var(--primary)' : 'none', borderRadius: '0', background: 'transparent', color: activeTab === 'active' ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer', border: 'none', fontWeight: activeTab === 'active' ? '700' : '400' }}
          onClick={() => setActiveTab('active')}
        >
          Active Connections
        </button>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading connections...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {filtered.map(conn => {
            const isRequester = conn.requesterId?._id === currentUser._id;
            const peer = isRequester ? conn.recipientId : conn.requesterId;

            return (
              <div key={conn._id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--surface-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold', color: 'var(--primary)' }}>
                    {peer?.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '18px' }}>{peer?.name || 'Unknown'}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: '4px 0 0 0' }}>
                      {peer?.email}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  {activeTab === 'pending' && !isRequester && (
                    <>
                      <button className="btn btn-ghost" style={{ padding: '8px 14px', color: '#e74c3c' }} onClick={() => handleStatusUpdate(conn._id, 'declined')}>
                        <X size={18} /> Decline
                      </button>
                      <button className="btn btn-primary" style={{ padding: '8px 16px' }} onClick={() => handleStatusUpdate(conn._id, 'accepted')}>
                        <Check size={18} /> Accept
                      </button>
                    </>
                  )}
                  {activeTab === 'pending' && isRequester && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '14px', padding: '10px', fontStyle: 'italic' }}>Waiting for response...</span>
                  )}
                  {activeTab === 'active' && (
                    <button className="btn btn-primary" style={{ padding: '8px 16px' }} onClick={() => navigate('/chat')}>
                      <MessageCircle size={18} /> Message
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              {activeTab === 'pending' ? 'No pending connection requests.' : 'No active connections yet. Browse the Skill Directory to connect with peers!'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
