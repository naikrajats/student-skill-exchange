import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import SkillDirectory from './pages/SkillDirectory';
import RequestBoard from './pages/RequestBoard';
import MatchingEngine from './pages/MatchingEngine';
import Connections from './pages/Connections';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Chat from './pages/Chat';
import { UserCircle, LayoutDashboard, Home as HomeIcon, BookOpen, MessageSquare, Users, Link as LinkIcon, LogIn, ShieldAlert, MessageCircle, LogOut } from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));

    // Listen for storage changes (login/logout)
    const handleStorage = () => {
      const stored = localStorage.getItem('user');
      setUser(stored ? JSON.parse(stored) : null);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Re-check user on every render (for same-tab login/logout)
  useEffect(() => {
    const interval = setInterval(() => {
      const stored = localStorage.getItem('user');
      const current = stored ? JSON.parse(stored) : null;
      if (JSON.stringify(current) !== JSON.stringify(user)) {
        setUser(current);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [user]);

  const isLoggedIn = !!user;
  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Navigation Bar */}
        <nav style={{ 
          borderBottom: '1px solid var(--border-color)', 
          background: 'rgba(19, 18, 27, 0.8)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '70px' }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>SB</div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '700' }}>SkillBridge</span>
            </Link>
            
            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
              <Link to="/" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                <HomeIcon size={18} /> Home
              </Link>

              {isLoggedIn && (
                <>
                  <Link to="/dashboard" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                    <LayoutDashboard size={18} /> Dashboard
                  </Link>
                  <Link to="/directory" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                    <BookOpen size={18} /> Skills
                  </Link>
                  <Link to="/requests" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                    <MessageSquare size={18} /> Requests
                  </Link>
                  <Link to="/matches" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                    <Users size={18} /> Matches
                  </Link>
                  <Link to="/connections" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                    <LinkIcon size={18} /> Connect
                  </Link>
                  <Link to="/chat" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                    <MessageCircle size={18} /> Chat
                  </Link>
                  <Link to="/profile" className="btn btn-ghost" style={{ padding: '8px 12px' }}>
                    <UserCircle size={18} /> Profile
                  </Link>

                  {/* Only show Admin link if user is admin */}
                  {isAdmin && (
                    <Link to="/admin" className="btn btn-ghost" style={{ padding: '8px 12px', color: '#e74c3c' }}>
                      <ShieldAlert size={18} /> Admin
                    </Link>
                  )}

                  <button onClick={handleLogout} className="btn btn-ghost" style={{ padding: '8px 12px', color: '#e74c3c', marginLeft: '5px', border: 'none', cursor: 'pointer' }}>
                    <LogOut size={18} /> Logout
                  </button>
                </>
              )}

              {!isLoggedIn && (
                <Link to="/login" className="btn btn-primary" style={{ padding: '8px 16px', marginLeft: '10px' }}>
                  <LogIn size={18} /> Sign In
                </Link>
              )}
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main style={{ flex: 1, padding: '40px 0' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/directory" element={<SkillDirectory />} />
            <Route path="/requests" element={<RequestBoard />} />
            <Route path="/matches" element={<MatchingEngine />} />
            <Route path="/connections" element={<Connections />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
