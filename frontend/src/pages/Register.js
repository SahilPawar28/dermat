import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Register = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'patient'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/register`, formData);
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" data-testid="register-page">
      <div className="auth-container">
        <h1 className="auth-title" data-testid="register-title">Create Account</h1>
        <p className="auth-subtitle" data-testid="register-subtitle">Join DermaCare today</p>

        <form onSubmit={handleSubmit} data-testid="register-form">
          <div className="form-group">
            <label className="form-label" data-testid="register-name-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              data-testid="register-name-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label" data-testid="register-email-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              data-testid="register-email-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label" data-testid="register-password-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
              minLength={6}
              data-testid="register-password-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label" data-testid="register-role-label">Register As</label>
            <select
              className="form-select"
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              data-testid="register-role-select"
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="husband">Husband</option>
              <option value="developer">Developer</option>
            </select>
          </div>

          <button 
            type="submit" 
            className="btn-submit" 
            disabled={loading}
            data-testid="register-submit-button"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-3" style={{color: '#718096'}}>
          Already have an account?{' '}
          <a 
            href="/login" 
            style={{color: '#667eea', fontWeight: 600, textDecoration: 'none'}}
            data-testid="register-login-link"
          >
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;
