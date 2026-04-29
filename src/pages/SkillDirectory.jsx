import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';

export default function SkillDirectory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDirectory();
  }, []);

  const fetchDirectory = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/skills/directory', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (userId) => {
    try {
      const res = await fetch('http://localhost:5000/api/connections', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ recipientId: userId, message: 'I would like to connect and share skills!' })
      });
      
      if (res.ok) {
        alert("Connection request sent!");
      } else {
        const err = await res.json();
        alert(err.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.skillsOffered.some(skill => skill.skillName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2>Skill Directory</h2>
          <p style={{ color: 'var(--text-muted)' }}>Browse and filter skills offered by your peers.</p>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search skills or names..." 
              className="input-field" 
              style={{ paddingLeft: '40px', width: '300px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-ghost"><Filter size={18} /> Filters</button>
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center' }}>Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {filteredUsers.map(user => (
            <div key={user._id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold' }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', marginBottom: '2px' }}>{user.name}</h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{user.bio || "No bio"}</p>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>Offers</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {user.skillsOffered.length === 0 && <span style={{fontSize:'12px', color:'var(--text-muted)'}}>None listed</span>}
                  {user.skillsOffered.map((skill, idx) => (
                    <span key={idx} className="skill-pill pill-offer">{skill.skillName}</span>
                  ))}
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>Needs</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {user.skillsNeeded.length === 0 && <span style={{fontSize:'12px', color:'var(--text-muted)'}}>None listed</span>}
                  {user.skillsNeeded.map((skill, idx) => (
                    <span key={idx} className="skill-pill pill-want">{skill}</span>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary" style={{ marginTop: 'auto' }} onClick={() => handleConnect(user._id)}>Connect</button>
            </div>
          ))}
          {filteredUsers.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No peers found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
