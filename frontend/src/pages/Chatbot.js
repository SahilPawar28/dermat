import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { FiSend } from 'react-icons/fi';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Chatbot = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your dermatology assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setSending(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API}/chat`, 
        { message: userMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages(prev => [...prev, { role: 'assistant', content: response.data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="dashboard" data-testid="chatbot-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="chatbot-brand">DermaCare</a>
          <div className="navbar-menu">
            <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>
            <button onClick={() => navigate('/chatbot')} className="nav-link" data-testid="nav-chatbot">Chatbot</button>
            <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="chatbot-title">
          AI Chat Assistant
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="chatbot-subtitle">
          Get instant answers to your skincare questions
        </p>

        <div className="dashboard-card" style={{maxWidth: '900px', margin: '0 auto'}} data-testid="chat-container">
          {/* Messages */}
          <div 
            style={{
              height: '500px',
              overflowY: 'auto',
              marginBottom: '1.5rem',
              padding: '1rem',
              background: '#f7fafc',
              borderRadius: '12px'
            }}
            data-testid="messages-container"
          >
            {messages.map((msg, idx) => (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  marginBottom: '1rem'
                }}
                data-testid={`message-${idx}`}
              >
                <div
                  style={{
                    maxWidth: '70%',
                    padding: '1rem',
                    borderRadius: '12px',
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                      : 'white',
                    color: msg.role === 'user' ? 'white' : '#2d3748',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.06)'
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {sending && (
              <div style={{display: 'flex', justifyContent: 'flex-start', marginBottom: '1rem'}} data-testid="typing-indicator">
                <div style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  background: 'white',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.06)'
                }}>
                  <div style={{display: 'flex', gap: '0.25rem'}}>
                    <span style={{animation: 'pulse 1.5s infinite'}}>●</span>
                    <span style={{animation: 'pulse 1.5s infinite 0.2s'}}>●</span>
                    <span style={{animation: 'pulse 1.5s infinite 0.4s'}}>●</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} style={{display: 'flex', gap: '1rem'}} data-testid="chat-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything about skincare..."
              className="form-input"
              style={{flex: 1}}
              disabled={sending}
              data-testid="chat-input"
            />
            <button 
              type="submit" 
              disabled={sending || !input.trim()}
              style={{
                padding: '0.875rem 2rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.3s ease'
              }}
              data-testid="send-button"
            >
              <FiSend /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
