import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { FiPlus, FiChevronDown, FiChevronUp } from 'react-icons/fi';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FAQPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [faqs, setFaqs] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ question: '', answer: '', category: 'General' });
  const isAdmin = user && ['doctor', 'husband', 'developer'].includes(user.role);

  useEffect(() => {
    fetchFAQs();
  }, []);

  const fetchFAQs = async () => {
    try {
      const response = await axios.get(`${API}/faqs`);
      setFaqs(response.data);
    } catch (error) {
      console.error('Error fetching FAQs:', error);
    }
  };

  const createFAQ = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.post(`${API}/faqs`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('FAQ added!');
      setShowModal(false);
      setFormData({ question: '', answer: '', category: 'General' });
      fetchFAQs();
    } catch (error) {
      toast.error('Failed to add FAQ');
    }
  };

  const groupedFAQs = faqs.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {});

  return (
    <div className="dashboard" data-testid="faq-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="faq-brand">DermaCare</a>
          <div className="navbar-menu">
            <button onClick={() => navigate('/')} className="nav-link" data-testid="nav-home">Home</button>
            <button onClick={() => navigate('/blog')} className="nav-link" data-testid="nav-blog">Blog</button>
            <button onClick={() => navigate('/faq')} className="nav-link" data-testid="nav-faq">FAQ</button>
            {user ? (
              <>
                <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>
                <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
              </>
            ) : (
              <button onClick={() => navigate('/login')} className="nav-btn" data-testid="nav-login">Sign In</button>
            )}
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <div>
            <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="faq-title">
              Frequently Asked Questions
            </h1>
            <p style={{color: '#718096'}} data-testid="faq-subtitle">
              Find answers to common questions about dermatology and skin care
            </p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setShowModal(true)} 
              className="btn-primary"
              style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}
              data-testid="add-faq-button"
            >
              <FiPlus /> Add FAQ
            </button>
          )}
        </div>

        {faqs.length === 0 ? (
          <div className="dashboard-card" data-testid="no-faqs">
            <p style={{color: '#718096'}}>No FAQs available yet</p>
          </div>
        ) : (
          <div style={{maxWidth: '900px', margin: '0 auto'}} data-testid="faqs-content">
            {Object.entries(groupedFAQs).map(([category, categoryFAQs]) => (
              <div key={category} style={{marginBottom: '3rem'}} data-testid={`category-${category}`}>
                <h2 style={{fontSize: '1.75rem', marginBottom: '1.5rem', color: '#667eea', fontFamily: 'Spectral'}}>
                  {category}
                </h2>
                
                {categoryFAQs.map(faq => (
                  <div 
                    key={faq.id}
                    className="dashboard-card"
                    style={{marginBottom: '1rem', cursor: 'pointer'}}
                    onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                    data-testid={`faq-${faq.id}`}
                  >
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <h3 style={{fontSize: '1.125rem', fontWeight: 600, flex: 1}} data-testid={`faq-question-${faq.id}`}>
                        {faq.question}
                      </h3>
                      {expandedId === faq.id ? <FiChevronUp size={24} color="#667eea" /> : <FiChevronDown size={24} color="#667eea" />}
                    </div>
                    
                    {expandedId === faq.id && (
                      <p style={{marginTop: '1rem', color: '#4a5568', lineHeight: '1.6'}} data-testid={`faq-answer-${faq.id}`}>
                        {faq.answer}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add FAQ Modal */}
      {showModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={() => setShowModal(false)}
          data-testid="faq-modal-overlay"
        >
          <div 
            style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '16px',
              maxWidth: '600px',
              width: '90%'
            }}
            onClick={(e) => e.stopPropagation()}
            data-testid="faq-modal"
          >
            <h2 style={{marginBottom: '1.5rem', fontFamily: 'Spectral'}} data-testid="modal-title">Add FAQ</h2>
            <form onSubmit={createFAQ}>
              <div className="form-group">
                <label className="form-label" data-testid="modal-category-label">Category</label>
                <select
                  className="form-select"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  data-testid="modal-category-select"
                >
                  <option value="General">General</option>
                  <option value="Treatments">Treatments</option>
                  <option value="Products">Products</option>
                  <option value="Appointments">Appointments</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" data-testid="modal-question-label">Question</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.question}
                  onChange={(e) => setFormData({...formData, question: e.target.value})}
                  required
                  data-testid="modal-question-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" data-testid="modal-answer-label">Answer</label>
                <textarea
                  className="form-input"
                  rows={5}
                  value={formData.answer}
                  onChange={(e) => setFormData({...formData, answer: e.target.value})}
                  required
                  data-testid="modal-answer-input"
                />
              </div>

              <div style={{display: 'flex', gap: '1rem', marginTop: '1.5rem'}}>
                <button type="submit" className="btn-submit" data-testid="modal-submit-button">
                  Add FAQ
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    background: '#e2e8f0',
                    color: '#2d3748',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                  data-testid="modal-cancel-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FAQPage;
