import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { FiCalendar, FiShoppingBag, FiCrosshair, FiMessageCircle, FiMic } from 'react-icons/fi';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [analyses, setAnalyses] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [apptRes, analysisRes] = await Promise.all([
        axios.get(`${API}/appointments`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API}/skin-analysis`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setAppointments(apptRes.data);
      setAnalyses(analysisRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  return (
    <div className="dashboard" data-testid="patient-dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="dashboard-brand">DermaCare</a>
          <div className="navbar-menu">
            <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>
            <button onClick={() => navigate('/appointments')} className="nav-link" data-testid="nav-appointments">Appointments</button>
            <button onClick={() => navigate('/shop')} className="nav-link" data-testid="nav-shop">Shop</button>
            <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="welcome-message">
          Welcome, {user?.name}!
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="dashboard-subtitle">
          Access all your dermatology services from one place
        </p>

        {/* Quick Actions */}
        <div className="dashboard-grid" data-testid="quick-actions">
          <div 
            className="dashboard-card" 
            onClick={() => navigate('/appointments')} 
            style={{cursor: 'pointer'}}
            data-testid="quick-action-appointments"
          >
            <FiCalendar size={48} color="#667eea" />
            <h3 style={{marginTop: '1rem', marginBottom: '0.5rem'}}>Book Appointment</h3>
            <p style={{color: '#718096'}}>Schedule a consultation with our dermatologists</p>
          </div>

          <div 
            className="dashboard-card" 
            onClick={() => navigate('/skin-analysis')} 
            style={{cursor: 'pointer'}}
            data-testid="quick-action-analysis"
          >
            <FiCrosshair size={48} color="#667eea" />
            <h3 style={{marginTop: '1rem', marginBottom: '0.5rem'}}>AI Skin Analysis</h3>
            <p style={{color: '#718096'}}>Upload images for instant AI-powered diagnosis</p>
          </div>

          <div 
            className="dashboard-card" 
            onClick={() => navigate('/chatbot')} 
            style={{cursor: 'pointer'}}
            data-testid="quick-action-chatbot"
          >
            <FiMessageCircle size={48} color="#667eea" />
            <h3 style={{marginTop: '1rem', marginBottom: '0.5rem'}}>Chat Support</h3>
            <p style={{color: '#718096'}}>Get instant answers from our AI assistant</p>
          </div>

          <div 
            className="dashboard-card" 
            onClick={() => navigate('/shop')} 
            style={{cursor: 'pointer'}}
            data-testid="quick-action-shop"
          >
            <FiShoppingBag size={48} color="#667eea" />
            <h3 style={{marginTop: '1rem', marginBottom: '0.5rem'}}>Shop Products</h3>
            <p style={{color: '#718096'}}>Browse our premium skincare collection</p>
          </div>

          <div 
            className="dashboard-card" 
            onClick={() => navigate('/voice-bot')} 
            style={{cursor: 'pointer'}}
            data-testid="quick-action-voice"
          >
            <FiMic size={48} color="#667eea" />
            <h3 style={{marginTop: '1rem', marginBottom: '0.5rem'}}>Voice Assistant</h3>
            <p style={{color: '#718096'}}>Try our voice-enabled assistant</p>
          </div>
        </div>

        {/* Recent Activities */}
        <div style={{marginTop: '3rem'}}>
          <h2 style={{fontSize: '2rem', marginBottom: '1.5rem', fontFamily: 'Spectral'}} data-testid="recent-activities-title">
            Recent Activities
          </h2>
          
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem'}}>
            {/* Appointments */}
            <div className="dashboard-card" data-testid="recent-appointments">
              <h3 style={{marginBottom: '1rem'}}>My Appointments</h3>
              {appointments.length === 0 ? (
                <p style={{color: '#718096'}} data-testid="no-appointments">No appointments yet</p>
              ) : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '0.75rem'}}>
                  {appointments.slice(0, 3).map(apt => (
                    <div 
                      key={apt.id} 
                      style={{
                        padding: '1rem',
                        background: '#f7fafc',
                        borderRadius: '8px',
                        borderLeft: '4px solid #667eea'
                      }}
                      data-testid={`appointment-${apt.id}`}
                    >
                      <div style={{fontWeight: 600}}>{apt.date} at {apt.time}</div>
                      <div style={{fontSize: '0.875rem', color: '#718096', marginTop: '0.25rem'}}>
                        Status: <span style={{color: apt.status === 'approved' ? '#48bb78' : apt.status === 'rejected' ? '#f56565' : '#ed8936'}}>
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Skin Analyses */}
            <div className="dashboard-card" data-testid="recent-analyses">
              <h3 style={{marginBottom: '1rem'}}>Recent Skin Analyses</h3>
              {analyses.length === 0 ? (
                <p style={{color: '#718096'}} data-testid="no-analyses">No analyses yet</p>
              ) : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '0.75rem'}}>
                  {analyses.slice(0, 3).map(analysis => (
                    <div 
                      key={analysis.id} 
                      style={{
                        padding: '1rem',
                        background: '#f7fafc',
                        borderRadius: '8px',
                        borderLeft: '4px solid #667eea'
                      }}
                      data-testid={`analysis-${analysis.id}`}
                    >
                      <div style={{fontWeight: 600}}>{analysis.diagnosis}</div>
                      <div style={{fontSize: '0.875rem', color: '#718096', marginTop: '0.25rem'}}>
                        Severity: {analysis.severity}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
