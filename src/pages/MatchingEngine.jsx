import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Users, BookOpen, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MatchingEngine() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState('needed'); // 'needed' or 'same'
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
  }, [filterMode]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/skills/matches?mode=${filterMode}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMatches(data);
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
        body: JSON.stringify({ recipientId: userId, message: 'Matched via SkillBridge!' })
      });
      if (res.ok) {
        alert('Connection request sent!');
      } else {
        const err = await res.json();
        alert(err.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container">
      <div style={{ textAlign: 'center', marginBottom: '40px', paddingTop: '20px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(124, 106, 247, 0.1)', color: 'var(--primary)', marginBottom: '20px' }}>
          <Sparkles size={32} />
        </div>
        <h2>Skill Matching</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
          Find peers who match your skills. Choose a matching mode below.
        </p>
      </div>

      {/* Filter Toggle */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '30px' }}>
        <button
          className={filterMode === 'needed' ? 'btn btn-primary' : 'btn btn-ghost'}
          onClick={() => setFilterMode('needed')}
          style={{ padding: '10px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Target size={18} /> Match by Needed Skills
        </button>
        <button
          className={filterMode === 'same' ? 'btn btn-primary' : 'btn btn-ghost'}
          onClick={() => setFilterMode('same')}
          style={{ padding: '10px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Users size={18} /> Match by Same Skills
        </button>
      </div>

      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', marginBottom: '30px' }}>
        {filterMode === 'needed'
          ? 'Showing peers who offer what you need, or need what you offer.'
          : 'Showing peers who share the same skills as you.'}
      </p>

      {loading ? <div style={{ textAlign: 'center', padding: '40px' }}>Analyzing skills...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '20px' }}>
          {matches.map(match => (
            <div key={match.user._id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #e077c2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 'bold', color: 'white', flexShrink: 0 }}>
                  {match.user.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '18px' }}>{match.user.name}</h3>
                    <span style={{
                      background: match.score >= 2 ? 'linear-gradient(135deg, #27ae60, #2ecc71)' : 'var(--primary)',
                      color: 'white', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '700'
                    }}>
                      Score: {match.score}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '4px 0 0' }}>{match.user.email}</p>
                </div>
              </div>

              {/* Matching reason */}
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                {match.reason}
              </div>

              {/* Matched skills */}
              {match.matchedSkills?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {match.matchedSkills.map((s, i) => (
                    <span key={i} className="skill-pill pill-offer" style={{ fontSize: '11px' }}>{s}</span>
                  ))}
                </div>
              )}

              <button className="btn btn-primary" style={{ marginTop: 'auto' }} onClick={() => handleConnect(match.user._id)}>
                Connect
              </button>
            </div>
          ))}
          {matches.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <p>No matches found. Try adding more skills to your profile!</p>
              <button className="btn btn-primary" onClick={() => navigate('/profile')} style={{ marginTop: '15px' }}>Go to Profile</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
