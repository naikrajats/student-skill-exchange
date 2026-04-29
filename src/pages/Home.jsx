import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Users, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="container">
      {/* Hero Section */}
      <div style={{ textAlign: 'center', maxWidth: '800px', margin: '60px auto' }}>
        <div style={{ display: 'inline-block', padding: '8px 16px', background: 'rgba(124, 106, 247, 0.1)', color: 'var(--primary)', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold', marginBottom: '24px' }}>
          Peer-to-Peer Intellectual Exchange
        </div>
        <h1 style={{ fontSize: '56px', marginBottom: '24px', lineHeight: '1.1' }}>
          Trade skills, not dollars. <br />
          <span style={{ color: 'var(--primary)' }}>Learn anything together.</span>
        </h1>
        <p style={{ fontSize: '20px', color: 'var(--text-muted)', marginBottom: '40px' }}>
          SkillBridge connects college students who want to share their expertise in exchange for learning something new. Join the community and start bridging the skill gap.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <Link to="/dashboard" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '18px' }}>
            Get Started <ArrowRight size={20} />
          </Link>
          <Link to="/profile" className="btn btn-ghost" style={{ padding: '16px 32px', fontSize: '18px' }}>
            Create Profile
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginTop: '80px' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(93, 232, 181, 0.1)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={24} />
          </div>
          <h3>List Your Offers</h3>
          <p style={{ color: 'var(--text-muted)' }}>Showcase the skills you excel at. Whether it's Python, Figma, or Calculus, someone out there wants to learn from you.</p>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(247, 167, 108, 0.1)', color: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={24} />
          </div>
          <h3>Find Your Wants</h3>
          <p style={{ color: 'var(--text-muted)' }}>Identify what you want to learn next. Our algorithm finds the perfect peers who have what you need.</p>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(124, 106, 247, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24} />
          </div>
          <h3>Smart Matches</h3>
          <p style={{ color: 'var(--text-muted)' }}>Get matched with students where mutual exchange is possible. High-value transactions without money involved.</p>
        </div>
      </div>
    </div>
  );
}
