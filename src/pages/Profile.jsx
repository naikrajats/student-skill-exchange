import { useState, useEffect } from 'react';
import { Edit2, Plus, X, Save, User, Mail, BookOpen, Target, Sparkles, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newOffer, setNewOffer] = useState('');
  const [newWant, setNewWant] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      } else {
        navigate('/login');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          bio: profile.bio,
          skillsOffered: profile.skillsOffered,
          skillsNeeded: profile.skillsNeeded
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        setIsEditing(false);
        setSaveMsg('Profile saved successfully!');
        setTimeout(() => setSaveMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = (type) => {
    if (type === 'offers' && newOffer.trim()) {
      setProfile({ ...profile, skillsOffered: [...profile.skillsOffered, { skillName: newOffer.trim(), proficiency: 'Intermediate' }] });
      setNewOffer('');
    } else if (type === 'wants' && newWant.trim()) {
      setProfile({ ...profile, skillsNeeded: [...profile.skillsNeeded, newWant.trim()] });
      setNewWant('');
    }
  };

  const handleRemoveSkill = (type, index) => {
    if (type === 'offers') {
      const updated = [...profile.skillsOffered];
      updated.splice(index, 1);
      setProfile({ ...profile, skillsOffered: updated });
    } else {
      const updated = [...profile.skillsNeeded];
      updated.splice(index, 1);
      setProfile({ ...profile, skillsNeeded: updated });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!profile) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px', height: '48px', border: '3px solid var(--primary)', borderTopColor: 'transparent',
            borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px'
          }}></div>
          <p style={{ color: 'var(--text-muted)' }}>Loading your profile...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const initials = profile.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  const joinDate = new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      {/* Success toast */}
      {saveMsg && (
        <div style={{
          position: 'fixed', top: '90px', right: '30px', zIndex: 200,
          background: 'linear-gradient(135deg, #27ae60, #2ecc71)', color: 'white',
          padding: '14px 24px', borderRadius: '12px', fontSize: '14px', fontWeight: '600',
          boxShadow: '0 8px 32px rgba(46, 204, 113, 0.3)', animation: 'slideIn 0.3s ease'
        }}>
          ✓ {saveMsg}
          <style>{`@keyframes slideIn { from { transform: translateX(100px); opacity:0; } to { transform: translateX(0); opacity:1; } }`}</style>
        </div>
      )}

      {/* Hero Header Card */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(124, 106, 247, 0.15), rgba(224, 119, 194, 0.1), rgba(78, 205, 196, 0.08))',
        borderRadius: '24px', border: '1px solid rgba(124, 106, 247, 0.2)',
        padding: '40px', marginBottom: '24px', position: 'relative', overflow: 'hidden'
      }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(124, 106, 247, 0.06)' }}></div>
        <div style={{ position: 'absolute', bottom: '-60px', left: '-30px', width: '160px', height: '160px', borderRadius: '50%', background: 'rgba(224, 119, 194, 0.05)' }}></div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: '28px', alignItems: 'center' }}>
            {/* Avatar */}
            <div style={{
              width: '110px', height: '110px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), #e077c2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '40px', fontWeight: '800', color: 'white', letterSpacing: '1px',
              boxShadow: '0 8px 32px rgba(124, 106, 247, 0.4)',
              border: '4px solid rgba(255,255,255,0.1)'
            }}>
              {initials}
            </div>

            <div>
              <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '6px', background: 'linear-gradient(135deg, #fff, #c8c2f5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {profile.name}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '15px', marginBottom: '8px' }}>
                <Mail size={15} /> {profile.email}
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{
                  background: profile.role === 'admin' ? 'linear-gradient(135deg, #e74c3c, #c0392b)' : 'linear-gradient(135deg, var(--primary), #9b59b6)',
                  padding: '4px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px'
                }}>
                  {profile.role}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Joined {joinDate}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            {isEditing ? (
              <>
                <button className="btn btn-ghost" onClick={() => { setIsEditing(false); fetchProfile(); }} style={{ padding: '10px 20px' }}>
                  <X size={16} /> Cancel
                </button>
                <button className="btn btn-primary" onClick={saveProfile} disabled={saving} style={{
                  padding: '10px 24px',
                  background: 'linear-gradient(135deg, #27ae60, #2ecc71)',
                  boxShadow: '0 4px 16px rgba(46, 204, 113, 0.3)'
                }}>
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-primary" onClick={() => setIsEditing(true)} style={{ padding: '10px 24px' }}>
                  <Edit2 size={16} /> Edit Profile
                </button>
                <button className="btn btn-ghost" onClick={handleLogout} style={{ padding: '10px 16px', color: '#e74c3c' }}>
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bio Section */}
      <div style={{
        background: 'var(--surface-base)', borderRadius: '20px', border: '1px solid var(--border-color)',
        padding: '28px', marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(124, 106, 247, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
            <Sparkles size={18} />
          </div>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>About Me</h3>
        </div>
        {isEditing ? (
          <textarea
            className="input-field"
            style={{ minHeight: '120px', resize: 'vertical', fontSize: '15px', lineHeight: '1.7', borderRadius: '12px' }}
            value={profile.bio || ''}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            placeholder="Tell others about yourself, your interests, and what you're passionate about..."
          />
        ) : (
          <p style={{ color: profile.bio ? 'var(--text-main)' : 'var(--text-muted)', lineHeight: '1.8', fontSize: '15px', margin: 0 }}>
            {profile.bio || "No bio added yet. Click 'Edit Profile' to add one!"}
          </p>
        )}
      </div>

      {/* Skills Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Skills Offered */}
        <div style={{
          background: 'var(--surface-base)', borderRadius: '20px', border: '1px solid var(--border-color)',
          padding: '28px', position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '0', left: '0', right: '0', height: '3px', background: 'linear-gradient(90deg, #27ae60, #2ecc71)' }}></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(46, 204, 113, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2ecc71' }}>
              <BookOpen size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>Skills I Offer</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{profile.skillsOffered?.length || 0} skills</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: isEditing ? '20px' : '0', minHeight: '40px' }}>
            {profile.skillsOffered?.length === 0 && !isEditing && (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>No skills added yet.</p>
            )}
            {profile.skillsOffered?.map((skill, index) => (
              <div key={index} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'rgba(46, 204, 113, 0.1)', border: '1px solid rgba(46, 204, 113, 0.25)',
                padding: '8px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', color: '#2ecc71'
              }}>
                {skill.skillName}
                {isEditing && (
                  <X size={14} style={{ cursor: 'pointer', opacity: 0.7 }} onClick={() => handleRemoveSkill('offers', index)} />
                )}
              </div>
            ))}
          </div>

          {isEditing && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text" className="input-field"
                style={{ padding: '10px 14px', fontSize: '14px', borderRadius: '12px', flex: 1 }}
                value={newOffer} onChange={(e) => setNewOffer(e.target.value)}
                placeholder="e.g. React, Python, Figma..."
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill('offers'))}
              />
              <button className="btn btn-ghost" style={{
                padding: '10px 14px', background: 'rgba(46, 204, 113, 0.1)', color: '#2ecc71', borderRadius: '12px'
              }} onClick={() => handleAddSkill('offers')}>
                <Plus size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Skills Needed */}
        <div style={{
          background: 'var(--surface-base)', borderRadius: '20px', border: '1px solid var(--border-color)',
          padding: '28px', position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '0', left: '0', right: '0', height: '3px', background: 'linear-gradient(90deg, #e077c2, #c060a8)' }}></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(224, 119, 194, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e077c2' }}>
              <Target size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>Skills I Want To Learn</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{profile.skillsNeeded?.length || 0} skills</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: isEditing ? '20px' : '0', minHeight: '40px' }}>
            {profile.skillsNeeded?.length === 0 && !isEditing && (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>No skills added yet.</p>
            )}
            {profile.skillsNeeded?.map((skill, index) => (
              <div key={index} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'rgba(224, 119, 194, 0.1)', border: '1px solid rgba(224, 119, 194, 0.25)',
                padding: '8px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', color: '#e077c2'
              }}>
                {skill}
                {isEditing && (
                  <X size={14} style={{ cursor: 'pointer', opacity: 0.7 }} onClick={() => handleRemoveSkill('wants', index)} />
                )}
              </div>
            ))}
          </div>

          {isEditing && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text" className="input-field"
                style={{ padding: '10px 14px', fontSize: '14px', borderRadius: '12px', flex: 1 }}
                value={newWant} onChange={(e) => setNewWant(e.target.value)}
                placeholder="e.g. Machine Learning, Docker..."
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill('wants'))}
              />
              <button className="btn btn-ghost" style={{
                padding: '10px 14px', background: 'rgba(224, 119, 194, 0.1)', color: '#e077c2', borderRadius: '12px'
              }} onClick={() => handleAddSkill('wants')}>
                <Plus size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Footer */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '24px'
      }}>
        {[
          { label: 'Skills Offered', value: profile.skillsOffered?.length || 0, color: '#2ecc71', icon: BookOpen },
          { label: 'Skills Wanted', value: profile.skillsNeeded?.length || 0, color: '#e077c2', icon: Target },
          { label: 'Member Since', value: joinDate, color: 'var(--primary)', icon: User },
        ].map((stat, i) => (
          <div key={i} style={{
            background: 'var(--surface-base)', borderRadius: '16px', border: '1px solid var(--border-color)',
            padding: '20px', textAlign: 'center'
          }}>
            <stat.icon size={20} style={{ color: stat.color, marginBottom: '8px' }} />
            <div style={{ fontSize: '24px', fontWeight: '800', color: stat.color, marginBottom: '4px' }}>{stat.value}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
