import React, { useState, useEffect } from 'react';
import { Trash2, ShieldAlert, Users, AlertTriangle, Ban, CheckCircle, Lock } from 'lucide-react';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [passError, setPassError] = useState('');

  const ADMIN_PASSWORD = 'admin@123';

  useEffect(() => {
    if (verified) fetchUsers();
  }, [verified]);

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/users', {
        headers: { 'x-admin-password': ADMIN_PASSWORD }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        const data = await res.json();
        setError(data.message || 'Access denied. Admin privileges required.');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': ADMIN_PASSWORD }
      });
      if (res.ok) {
        setUsers(users.filter(user => user._id !== id));
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete user.');
      }
    } catch (err) {
      alert('Server error');
    }
  };

  const handleBlockUser = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${id}/block`, {
        method: 'PUT',
        headers: { 'x-admin-password': ADMIN_PASSWORD }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(users.map(u => u._id === id ? { ...u, isBlocked: data.user.isBlocked } : u));
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to block user.');
      }
    } catch (err) {
      alert('Server error');
    }
  };

  const activeUsers = users.filter(u => !u.isBlocked).length;
  const blockedUsers = users.filter(u => u.isBlocked).length;

  const handleVerify = (e) => {
    e.preventDefault();
    if (adminPass === ADMIN_PASSWORD) {
      setVerified(true);
      setPassError('');
    } else {
      setPassError('Incorrect admin password.');
    }
  };

  if (!verified) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '40px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(231, 76, 60, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Lock size={28} color="#e74c3c" />
          </div>
          <h2 style={{ marginBottom: '8px' }}>Admin Access</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>Enter admin password to continue</p>

          {passError && (
            <div style={{ padding: '10px', background: 'rgba(235, 87, 87, 0.1)', color: '#eb5757', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
              {passError}
            </div>
          )}

          <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input
              type="password" className="input-field" placeholder="Enter admin password"
              value={adminPass} onChange={e => setAdminPass(e.target.value)}
              style={{ textAlign: 'center', fontSize: '16px' }}
              autoFocus
            />
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #e74c3c, #c0392b)' }}>
              <ShieldAlert size={18} /> Verify Access
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldAlert size={24} color="#e74c3c" />
            <h2 style={{ color: '#e74c3c' }}>Admin Dashboard</h2>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Monitor users and manage platform safety.</p>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '30px' }}>
        <div style={{ background: 'var(--surface-base)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '20px', textAlign: 'center' }}>
          <Users size={20} style={{ color: 'var(--primary)', marginBottom: '8px' }} />
          <div style={{ fontSize: '28px', fontWeight: '800', color: 'var(--primary)' }}>{users.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>TOTAL USERS</div>
        </div>
        <div style={{ background: 'var(--surface-base)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '20px', textAlign: 'center' }}>
          <CheckCircle size={20} style={{ color: '#2ecc71', marginBottom: '8px' }} />
          <div style={{ fontSize: '28px', fontWeight: '800', color: '#2ecc71' }}>{activeUsers}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ACTIVE</div>
        </div>
        <div style={{ background: 'var(--surface-base)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '20px', textAlign: 'center' }}>
          <Ban size={20} style={{ color: '#e74c3c', marginBottom: '8px' }} />
          <div style={{ fontSize: '28px', fontWeight: '800', color: '#e74c3c' }}>{blockedUsers}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>BLOCKED</div>
        </div>
      </div>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(235, 87, 87, 0.1)', color: '#eb5757', borderRadius: '12px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {loading ? <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading users...</div> : (
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--surface-light)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '15px 20px', fontWeight: '600' }}>Name</th>
                <th style={{ padding: '15px 20px', fontWeight: '600' }}>Email</th>
                <th style={{ padding: '15px 20px', fontWeight: '600' }}>Role</th>
                <th style={{ padding: '15px 20px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '15px 20px', fontWeight: '600' }}>Joined</th>
                <th style={{ padding: '15px 20px', fontWeight: '600', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id} style={{ borderBottom: '1px solid var(--border-color)', opacity: user.isBlocked ? 0.6 : 1 }}>
                  <td style={{ padding: '15px 20px', fontWeight: '600' }}>{user.name}</td>
                  <td style={{ padding: '15px 20px', color: 'var(--text-muted)' }}>{user.email}</td>
                  <td style={{ padding: '15px 20px' }}>
                    <span style={{
                      background: user.role === 'admin' ? 'rgba(231,76,60,0.15)' : 'rgba(124,106,247,0.15)',
                      color: user.role === 'admin' ? '#e74c3c' : 'var(--primary)',
                      padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700'
                    }}>{user.role}</span>
                  </td>
                  <td style={{ padding: '15px 20px' }}>
                    <span style={{
                      background: user.isBlocked ? 'rgba(231,76,60,0.15)' : 'rgba(46,204,113,0.15)',
                      color: user.isBlocked ? '#e74c3c' : '#2ecc71',
                      padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700'
                    }}>
                      {user.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td style={{ padding: '15px 20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => handleBlockUser(user._id)}
                        style={{
                          background: user.isBlocked ? 'rgba(46,204,113,0.1)' : 'rgba(243,156,18,0.1)',
                          color: user.isBlocked ? '#2ecc71' : '#f39c12',
                          padding: '6px 12px', border: 'none', cursor: 'pointer', borderRadius: '8px',
                          display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600'
                        }}
                      >
                        {user.isBlocked ? <><CheckCircle size={14} /> Unblock</> : <><Ban size={14} /> Block</>}
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user._id)}
                        style={{ background: 'rgba(235, 87, 87, 0.1)', color: '#eb5757', padding: '6px 12px', border: 'none', cursor: 'pointer', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600' }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
