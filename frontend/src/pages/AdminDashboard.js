import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [products, setProducts] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [statsRes, apptRes, prodRes, blogRes] = await Promise.all([
        axios.get(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/appointments`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/products`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/blogs`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setStats(statsRes.data);
      setAppointments(apptRes.data);
      setProducts(prodRes.data);
      setBlogs(blogRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const updateAppointment = async (id, status) => {
    const token = localStorage.getItem('token');
    try {
      await axios.patch(`${API}/appointments/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`Appointment ${status}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update appointment');
    }
  };

  return (
    <div className="dashboard" data-testid="admin-dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="admin-brand">DermaCare Admin</a>
          <div className="navbar-menu">
            <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>
            <button onClick={() => navigate('/blog')} className="nav-link" data-testid="nav-blog">Blog</button>
            <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="admin-welcome">
          Admin Dashboard
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="admin-subtitle">
          Welcome, {user?.name} ({user?.role})
        </p>

        {/* Tabs */}
        <div style={{display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid #e2e8f0'}} data-testid="admin-tabs">
          <button 
            onClick={() => setActiveTab('overview')} 
            style={{
              padding: '1rem 2rem',
              border: 'none',
              background: 'transparent',
              borderBottom: activeTab === 'overview' ? '3px solid #667eea' : 'none',
              color: activeTab === 'overview' ? '#667eea' : '#718096',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            data-testid="tab-overview"
          >
            Overview
          </button>
          <button 
            onClick={() => setActiveTab('appointments')} 
            style={{
              padding: '1rem 2rem',
              border: 'none',
              background: 'transparent',
              borderBottom: activeTab === 'appointments' ? '3px solid #667eea' : 'none',
              color: activeTab === 'appointments' ? '#667eea' : '#718096',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            data-testid="tab-appointments"
          >
            Appointments
          </button>
          <button 
            onClick={() => setActiveTab('products')} 
            style={{
              padding: '1rem 2rem',
              border: 'none',
              background: 'transparent',
              borderBottom: activeTab === 'products' ? '3px solid #667eea' : 'none',
              color: activeTab === 'products' ? '#667eea' : '#718096',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            data-testid="tab-products"
          >
            Products
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div data-testid="overview-content">
            <div className="dashboard-grid">
              <div className="dashboard-card" data-testid="stat-users">
                <h3 style={{color: '#718096', fontSize: '0.875rem', marginBottom: '0.5rem'}}>Total Users</h3>
                <div style={{fontSize: '2.5rem', fontWeight: 700, color: '#667eea'}}>{stats.total_users}</div>
              </div>
              <div className="dashboard-card" data-testid="stat-appointments">
                <h3 style={{color: '#718096', fontSize: '0.875rem', marginBottom: '0.5rem'}}>Total Appointments</h3>
                <div style={{fontSize: '2.5rem', fontWeight: 700, color: '#667eea'}}>{stats.total_appointments}</div>
              </div>
              <div className="dashboard-card" data-testid="stat-pending">
                <h3 style={{color: '#718096', fontSize: '0.875rem', marginBottom: '0.5rem'}}>Pending Appointments</h3>
                <div style={{fontSize: '2.5rem', fontWeight: 700, color: '#ed8936'}}>{stats.pending_appointments}</div>
              </div>
              <div className="dashboard-card" data-testid="stat-products">
                <h3 style={{color: '#718096', fontSize: '0.875rem', marginBottom: '0.5rem'}}>Total Products</h3>
                <div style={{fontSize: '2.5rem', fontWeight: 700, color: '#667eea'}}>{stats.total_products}</div>
              </div>
            </div>
          </div>
        )}

        {/* Appointments Tab */}
        {activeTab === 'appointments' && (
          <div data-testid="appointments-content">
            <h2 style={{fontSize: '1.5rem', marginBottom: '1rem', fontFamily: 'Spectral'}}>Manage Appointments</h2>
            {appointments.length === 0 ? (
              <p style={{color: '#718096'}} data-testid="no-appointments">No appointments</p>
            ) : (
              <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                {appointments.map(apt => (
                  <div 
                    key={apt.id} 
                    className="dashboard-card"
                    style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}
                    data-testid={`appointment-${apt.id}`}
                  >
                    <div>
                      <h3>{apt.user_name}</h3>
                      <p style={{color: '#718096', marginTop: '0.5rem'}}>
                        {apt.date} at {apt.time}
                      </p>
                      <p style={{color: '#718096', fontSize: '0.875rem'}}>
                        Status: <span style={{fontWeight: 600, color: apt.status === 'approved' ? '#48bb78' : apt.status === 'rejected' ? '#f56565' : '#ed8936'}}>
                          {apt.status}
                        </span>
                      </p>
                    </div>
                    {apt.status === 'pending' && (
                      <div style={{display: 'flex', gap: '0.5rem'}}>
                        <button 
                          onClick={() => updateAppointment(apt.id, 'approved')} 
                          style={{
                            padding: '0.5rem 1.5rem',
                            background: '#48bb78',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                          data-testid={`approve-${apt.id}`}
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => updateAppointment(apt.id, 'rejected')} 
                          style={{
                            padding: '0.5rem 1.5rem',
                            background: '#f56565',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                          data-testid={`reject-${apt.id}`}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div data-testid="products-content">
            <h2 style={{fontSize: '1.5rem', marginBottom: '1rem', fontFamily: 'Spectral'}}>Manage Products</h2>
            <div className="product-grid">
              {products.map(product => (
                <div key={product.id} className="product-card" data-testid={`product-${product.id}`}>
                  <img src={product.image} alt={product.name} className="product-image" />
                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-price">₹{product.price}</p>
                    <p style={{color: '#718096', fontSize: '0.875rem'}}>Stock: {product.stock}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
