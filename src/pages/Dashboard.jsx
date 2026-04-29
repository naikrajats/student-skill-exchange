import { useState, useEffect } from 'react';
import { Search, BookOpen, Users, MessageSquare, Link as LinkIcon, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({ skills: 0, connections: 0, requests: 0, matches: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
    try {
      const [profileRes, connectionsRes, requestsRes, directoryRes] = await Promise.all([
        fetch('http://localhost:5000/api/auth/profile', { headers }),
        fetch('http://localhost:5000/api/connections', { headers }),
        fetch('http://localhost:5000/api/requests', { headers }),
        fetch('http://localhost:5000/api/skills/directory', { headers }),
      ]);

      const profile = profileRes.ok ? await profileRes.json() : {};
      const connections = connectionsRes.ok ? await connectionsRes.json() : [];
      const requests = requestsRes.ok ? await requestsRes.json() : [];
      const directory = directoryRes.ok ? await directoryRes.json() : [];

      setStats({
        skills: (profile.skillsOffered?.length || 0) + (profile.skillsNeeded?.length || 0),
        connections: connections.filter(c => c.status === 'accepted').length,
        requests: requests.length,
        matches: directory.length,
      });
      setRecentUsers(directory.slice(0, 4));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Your Skills', value: stats.skills, icon: BookOpen, color: '#2ecc71', link: '/profile' },
    { label: 'Connections', value: stats.connections, icon: LinkIcon, color: 'var(--primary)', link: '/connections' },
    { label: 'Help Requests', value: stats.requests, icon: MessageSquare, color: '#e077c2', link: '/requests' },
    { label: 'Peers on Platform', value: stats.matches, icon: Users, color: '#f7a76c', link: '/directory' },
  ];

  return (
    <div className="container">
      {/* Welcome */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
          Welcome back, <span style={{ color: 'var(--primary)' }}>{currentUser.name || 'Student'}</span>!
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>Here's an overview of your SkillBridge activity.</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
        {statCards.map((stat, i) => (
          <Link to={stat.link} key={i} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="glass-card" style={{ textAlign: 'center', cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${stat.color}15`, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <stat.icon size={24} />
              </div>
              <div style={{ fontSize: '32px', fontWeight: '800', color: stat.color }}>{loading ? '—' : stat.value}</div>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>{stat.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Peers */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '22px' }}>Recent Peers</h2>
        <Link to="/directory" className="btn btn-ghost" style={{ padding: '8px 16px' }}>View All →</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {recentUsers.map(user => (
          <div key={user._id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold' }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px' }}>{user.name}</h3>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{user.email}</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {user.skillsOffered?.slice(0, 3).map((s, idx) => (
                <span key={idx} className="skill-pill pill-offer" style={{ fontSize: '11px' }}>{s.skillName}</span>
              ))}
            </div>
          </div>
        ))}
        {!loading && recentUsers.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No other users yet. Share the platform with your classmates!
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '40px' }}>
        <Link to="/profile" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ textAlign: 'center', cursor: 'pointer', padding: '30px' }}>
            <Sparkles size={24} style={{ color: 'var(--primary)', marginBottom: '10px' }} />
            <h3 style={{ marginBottom: '4px' }}>Edit Your Profile</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Add skills & bio</p>
          </div>
        </Link>
        <Link to="/requests" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ textAlign: 'center', cursor: 'pointer', padding: '30px' }}>
            <MessageSquare size={24} style={{ color: '#e077c2', marginBottom: '10px' }} />
            <h3 style={{ marginBottom: '4px' }}>Post a Request</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Ask for help</p>
          </div>
        </Link>
        <Link to="/matches" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ textAlign: 'center', cursor: 'pointer', padding: '30px' }}>
            <Users size={24} style={{ color: '#2ecc71', marginBottom: '10px' }} />
            <h3 style={{ marginBottom: '4px' }}>Find Matches</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>See who fits</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
