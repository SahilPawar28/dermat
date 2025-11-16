import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { FiUpload } from 'react-icons/fi';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SkinAnalysis = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const fetchHistory = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`${API}/skin-analysis`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      toast.error('Please select an image');
      return;
    }

    if (!user) {
      toast.error('Please login to use this feature');
      navigate('/login');
      return;
    }

    setAnalyzing(true);
    const token = localStorage.getItem('token');
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await axios.post(`${API}/skin-analysis`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setResult(response.data);
      toast.success('Analysis complete!');
      fetchHistory();
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="dashboard" data-testid="skin-analysis-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="analysis-brand">DermaCare</a>
          <div className="navbar-menu">
            {user && <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>}
            <button onClick={() => navigate('/skin-analysis')} className="nav-link" data-testid="nav-analysis">AI Analysis</button>
            {user ? (
              <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
            ) : (
              <button onClick={() => navigate('/login')} className="nav-btn" data-testid="nav-login">Sign In</button>
            )}
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="analysis-title">
          AI Skin Analysis
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="analysis-subtitle">
          Upload a skin image for instant AI-powered diagnosis
        </p>

        <div style={{display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem'}}>
          {/* Upload Section */}
          <div className="dashboard-card" data-testid="upload-section">
            <h2 style={{marginBottom: '1.5rem', fontFamily: 'Spectral'}}>Upload Image</h2>
            
            {!preview ? (
              <div 
                style={{
                  border: '3px dashed #e2e8f0',
                  borderRadius: '12px',
                  padding: '3rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onClick={() => document.getElementById('file-input').click()}
                data-testid="upload-area"
              >
                <FiUpload size={48} color="#667eea" style={{marginBottom: '1rem'}} />
                <p style={{color: '#718096', marginBottom: '0.5rem'}}>Click to upload or drag and drop</p>
                <p style={{color: '#a0aec0', fontSize: '0.875rem'}}>JPG, PNG up to 10MB</p>
              </div>
            ) : (
              <div data-testid="preview-section">
                <img 
                  src={preview} 
                  alt="Preview" 
                  style={{width: '100%', borderRadius: '12px', marginBottom: '1rem'}}
                  data-testid="preview-image"
                />
                <div style={{display: 'flex', gap: '1rem'}}>
                  <button 
                    onClick={() => {
                      setPreview(null);
                      setSelectedFile(null);
                      setResult(null);
                    }}
                    style={{
                      flex: 1,
                      padding: '0.875rem',
                      background: '#e2e8f0',
                      color: '#2d3748',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                    data-testid="change-image-button"
                  >
                    Change Image
                  </button>
                  <button 
                    onClick={handleAnalyze}
                    disabled={analyzing}
                    className="btn-primary"
                    style={{flex: 1}}
                    data-testid="analyze-button"
                  >
                    {analyzing ? 'Analyzing...' : 'Analyze Now'}
                  </button>
                </div>
              </div>
            )}

            <input
              id="file-input"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{display: 'none'}}
              data-testid="file-input"
            />

            {/* Result */}
            {result && (
              <div 
                style={{
                  marginTop: '2rem',
                  padding: '1.5rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '12px',
                  color: 'white'
                }}
                data-testid="analysis-result"
              >
                <h3 style={{marginBottom: '1rem', color: 'white'}}>Analysis Result</h3>
                <div style={{marginBottom: '1rem'}}>
                  <strong>Diagnosis:</strong> {result.diagnosis}
                </div>
                <div style={{marginBottom: '1rem'}}>
                  <strong>Severity:</strong> {result.severity}
                </div>
                <div>
                  <strong>Explanation:</strong>
                  <p style={{marginTop: '0.5rem', lineHeight: '1.6'}}>{result.explanation}</p>
                </div>
              </div>
            )}
          </div>

          {/* History Section */}
          <div className="dashboard-card" data-testid="history-section">
            <h2 style={{marginBottom: '1.5rem', fontFamily: 'Spectral'}}>Analysis History</h2>
            {!user ? (
              <p style={{color: '#718096'}} data-testid="login-prompt">Login to view your history</p>
            ) : history.length === 0 ? (
              <p style={{color: '#718096'}} data-testid="no-history">No analyses yet</p>
            ) : (
              <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '600px', overflowY: 'auto'}}>
                {history.map(item => (
                  <div 
                    key={item.id} 
                    style={{
                      padding: '1rem',
                      background: '#f7fafc',
                      borderRadius: '8px',
                      borderLeft: '4px solid #667eea'
                    }}
                    data-testid={`history-item-${item.id}`}
                  >
                    <div style={{fontWeight: 600, marginBottom: '0.5rem'}}>{item.diagnosis}</div>
                    <div style={{fontSize: '0.875rem', color: '#718096'}}>Severity: {item.severity}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div 
          className="dashboard-card" 
          style={{marginTop: '2rem', background: '#fffbeb', border: '1px solid #f59e0b'}}
          data-testid="disclaimer"
        >
          <p style={{color: '#92400e', fontSize: '0.875rem'}}>
            <strong>Disclaimer:</strong> This AI analysis is for preliminary assessment only. 
            Always consult with a qualified dermatologist for accurate diagnosis and treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SkinAnalysis;
