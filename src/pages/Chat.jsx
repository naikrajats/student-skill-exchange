import React, { useState, useEffect, useRef } from 'react';
import { Send, User, MessageCircle, Search, UserPlus, ArrowLeft } from 'lucide-react';

export default function Chat() {
  const [contacts, setContacts] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) setCurrentUser(JSON.parse(userStr));
    fetchConnectedPeople();
  }, []);

  useEffect(() => {
    if (activeUser) fetchMessages(activeUser._id);
  }, [activeUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConnectedPeople = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/connections', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const connections = await res.json();
        const me = JSON.parse(localStorage.getItem('user') || '{}');
        const connectedUsers = connections
          .filter(c => c.status === 'accepted')
          .map(c => {
            const isRequester = c.requesterId?._id === me._id;
            return isRequester ? c.recipientId : c.requesterId;
          })
          .filter(u => u && u._id);
        setContacts(connectedUsers);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/skills/directory', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Exclude users already in contacts
        const contactIds = contacts.map(c => c._id);
        setAllUsers(data.filter(u => !contactIds.includes(u._id)));
      }
    } catch (err) { console.error(err); }
  };

  const fetchMessages = async (userId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/messages/${userId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) setMessages(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeUser) return;
    try {
      const res = await fetch('http://localhost:5000/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ receiverId: activeUser._id, content: newMessage })
      });
      if (res.ok) {
        const msg = await res.json();
        setMessages([...messages, msg]);
        setNewMessage('');
        // Add to contacts if not already there
        if (!contacts.find(c => c._id === activeUser._id)) {
          setContacts([...contacts, activeUser]);
        }
      }
    } catch (err) { console.error(err); }
  };

  const handleStartNewChat = (user) => {
    setActiveUser(user);
    setShowNewChat(false);
    setSearchTerm('');
    // Add to contacts list if not there
    if (!contacts.find(c => c._id === user._id)) {
      setContacts(prev => [...prev, user]);
    }
  };

  const handleOpenNewChat = () => {
    setShowNewChat(true);
    fetchAllUsers();
  };

  const filteredContacts = contacts.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredNewUsers = allUsers.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container" style={{ display: 'flex', gap: '20px', height: 'calc(100vh - 150px)' }}>
      {/* Sidebar */}
      <div style={{
        width: '320px', display: 'flex', flexDirection: 'column',
        background: 'var(--surface-base)', borderRadius: '20px',
        border: '1px solid var(--border-color)', overflow: 'hidden'
      }}>
        {/* Sidebar Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)' }}>
          {showNewChat ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                <button onClick={() => { setShowNewChat(false); setSearchTerm(''); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}>
                  <ArrowLeft size={20} />
                </button>
                <h3 style={{ margin: 0, fontSize: '18px' }}>New Chat</h3>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
              <MessageCircle size={20} color="var(--primary)" />
              <h3 style={{ margin: 0, fontSize: '18px' }}>Messages</h3>
              <button onClick={handleOpenNewChat} style={{
                marginLeft: 'auto', background: 'rgba(124, 106, 247, 0.1)', border: 'none',
                color: 'var(--primary)', cursor: 'pointer', padding: '6px 10px', borderRadius: '8px',
                display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '600'
              }}>
                <UserPlus size={14} /> New
              </button>
            </div>
          )}
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
            <input
              type="text" className="input-field"
              placeholder={showNewChat ? "Search all users..." : "Search contacts..."}
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '36px', padding: '8px 12px 8px 36px', fontSize: '13px' }}
            />
          </div>
        </div>

        {/* Contact / User List */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {showNewChat ? (
            <>
              {filteredNewUsers.length === 0 && (
                <div style={{ padding: '30px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p style={{ fontSize: '14px' }}>No new users found.</p>
                </div>
              )}
              {filteredNewUsers.map(user => (
                <div key={user._id} onClick={() => handleStartNewChat(user)} style={{
                  padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '12px',
                  cursor: 'pointer', borderBottom: '1px solid var(--border-color)', transition: 'background 0.15s'
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-light)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{
                    width: '42px', height: '42px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #2ecc71, #27ae60)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px', fontWeight: '700', color: 'white', flexShrink: 0
                  }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '600', fontSize: '14px' }}>{user.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.skillsOffered?.map(s => s.skillName).join(', ') || user.email}
                    </div>
                  </div>
                  <UserPlus size={16} color="var(--primary)" />
                </div>
              ))}
            </>
          ) : (
            <>
              {loading && <p style={{ padding: '20px', color: 'var(--text-muted)', textAlign: 'center' }}>Loading...</p>}
              {!loading && filteredContacts.length === 0 && (
                <div style={{ padding: '30px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <MessageCircle size={32} style={{ opacity: 0.3, marginBottom: '10px' }} />
                  <p style={{ fontSize: '14px', margin: 0 }}>No conversations yet.</p>
                  <button onClick={handleOpenNewChat} style={{
                    marginTop: '12px', background: 'var(--primary)', color: 'white', border: 'none',
                    padding: '8px 16px', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
                  }}>
                    <UserPlus size={14} /> Start a New Chat
                  </button>
                </div>
              )}
              {filteredContacts.map(user => (
                <div key={user._id} onClick={() => setActiveUser(user)} style={{
                  padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '12px',
                  cursor: 'pointer',
                  background: activeUser?._id === user._id ? 'rgba(124, 106, 247, 0.1)' : 'transparent',
                  borderLeft: activeUser?._id === user._id ? '3px solid var(--primary)' : '3px solid transparent',
                  borderBottom: '1px solid var(--border-color)', transition: 'background 0.15s'
                }}
                  onMouseEnter={e => { if (activeUser?._id !== user._id) e.currentTarget.style.background = 'var(--surface-light)'; }}
                  onMouseLeave={e => { if (activeUser?._id !== user._id) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div style={{
                    width: '42px', height: '42px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary), #e077c2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px', fontWeight: '700', color: 'white', flexShrink: 0
                  }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '600', fontSize: '14px' }}>{user.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        background: 'var(--surface-base)', borderRadius: '20px',
        border: '1px solid var(--border-color)', overflow: 'hidden'
      }}>
        {activeUser ? (
          <>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), #e077c2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '16px', fontWeight: '700', color: 'white'
              }}>
                {activeUser.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px' }}>{activeUser.name}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{activeUser.email}</span>
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>
                  <MessageCircle size={40} style={{ opacity: 0.2, marginBottom: '10px' }} />
                  <p>No messages yet. Say hello! 👋</p>
                </div>
              )}
              {messages.map(msg => {
                const isMine = msg.senderId === currentUser?._id;
                return (
                  <div key={msg._id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '65%' }}>
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: isMine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: isMine ? 'linear-gradient(135deg, var(--primary), #9b59b6)' : 'var(--surface-light)',
                      border: isMine ? 'none' : '1px solid var(--border-color)',
                      color: 'white', fontSize: '14px', lineHeight: '1.5'
                    }}>
                      {msg.content}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', textAlign: isMine ? 'right' : 'left', paddingInline: '4px' }}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)' }}>
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '12px' }}>
                <input type="text" className="input-field" placeholder="Type a message..."
                  value={newMessage} onChange={e => setNewMessage(e.target.value)}
                  style={{ flex: 1, borderRadius: '16px', padding: '12px 20px' }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0 20px', borderRadius: '16px', background: 'linear-gradient(135deg, var(--primary), #9b59b6)' }}>
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '12px' }}>
            <MessageCircle size={48} style={{ opacity: 0.2 }} />
            <p style={{ fontSize: '16px', fontWeight: '600' }}>Select a contact or start a new chat</p>
            <button onClick={handleOpenNewChat} style={{
              marginTop: '8px', background: 'var(--primary)', color: 'white', border: 'none',
              padding: '10px 24px', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <UserPlus size={16} /> Start New Chat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
