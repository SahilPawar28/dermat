import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { FiCalendar, FiShoppingBag, FiMessageCircle, FiCrosshair, FiMic } from 'react-icons/fi';

const Landing = () => {
  const navigate = useNavigate();
  const { user, logout, cart } = useContext(AuthContext);

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="navbar-brand">DermaCare</a>
          <div className="navbar-menu">
            <a href="#features" className="nav-link" data-testid="nav-features">Features</a>
            <a href="/blog" className="nav-link" data-testid="nav-blog">Blog</a>
            <a href="/faq" className="nav-link" data-testid="nav-faq">FAQ</a>
            <a href="/shop" className="nav-link" data-testid="nav-shop" style={{position: 'relative'}}>
              Shop
              {cart.length > 0 && <span className="cart-badge" data-testid="cart-badge">{cart.length}</span>}
            </a>
            {user ? (
              <>
                <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">
                  Dashboard
                </button>
                <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
              </>
            ) : (
              <button onClick={() => navigate('/login')} className="nav-btn" data-testid="nav-login">Sign In</button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" data-testid="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <h1 data-testid="hero-title">Your Skin Deserves Expert Care</h1>
            <p data-testid="hero-subtitle">
              Advanced dermatology solutions with AI-powered diagnostics, 
              personalized consultations, and premium skincare products.
            </p>
            <div className="hero-buttons">
              <button 
                className="btn-primary" 
                onClick={() => navigate(user ? '/appointments' : '/register')}
                data-testid="hero-cta-book"
              >
                Book Appointment
              </button>
              <button 
                className="btn-secondary" 
                onClick={() => navigate('/skin-analysis')}
                data-testid="hero-cta-analysis"
              >
                Try AI Analysis
              </button>
            </div>
          </div>
          <div className="hero-image">
            <img 
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&h=600&fit=crop" 
              alt="Dermatology care" 
              style={{width: '100%', borderRadius: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)'}}
              data-testid="hero-image"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features" data-testid="features-section">
        <div className="features-container">
          <h2 className="section-title" data-testid="features-title">Comprehensive Skin Care Solutions</h2>
          <p className="section-subtitle" data-testid="features-subtitle">
            Everything you need for healthy, radiant skin
          </p>
          
          <div className="features-grid">
            <div className="feature-card" data-testid="feature-appointments">
              <div className="feature-icon"><FiCalendar /></div>
              <h3>Online Appointments</h3>
              <p>Schedule consultations with our expert dermatologists at your convenience. Easy booking and instant confirmation.</p>
            </div>

            <div className="feature-card" data-testid="feature-ai-analysis">
              <div className="feature-icon"><FiCrosshair /></div>
              <h3>AI Skin Analysis</h3>
              <p>Upload skin images for instant AI-powered analysis. Get preliminary diagnosis and severity assessment.</p>
            </div>

            <div className="feature-card" data-testid="feature-chatbot">
              <div className="feature-icon"><FiMessageCircle /></div>
              <h3>24/7 Chatbot Support</h3>
              <p>Get instant answers to your skincare questions anytime with our intelligent AI assistant.</p>
            </div>

            <div className="feature-card" data-testid="feature-shop">
              <div className="feature-icon"><FiShoppingBag /></div>
              <h3>Premium Products</h3>
              <p>Browse our curated collection of dermatologist-approved skincare products with secure checkout.</p>
            </div>

            <div className="feature-card" data-testid="feature-voice">
              <div className="feature-icon"><FiMic /></div>
              <h3>Voice Assistant</h3>
              <p>Experience hands-free interaction with our voice-enabled assistant for skincare guidance.</p>
            </div>

            <div className="feature-card" data-testid="feature-education">
              <div className="feature-icon">📚</div>
              <h3>Educational Content</h3>
              <p>Access expert articles, skincare tips, and frequently asked questions to stay informed.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: '#2d3748',
        color: 'white',
        padding: '3rem 2rem',
        textAlign: 'center'
      }} data-testid="footer">
        <div style={{maxWidth: '1400px', margin: '0 auto'}}>
          <h3 style={{marginBottom: '1rem', fontFamily: 'Spectral'}}>DermaCare Clinic</h3>
          <p style={{color: '#a0aec0', marginBottom: '2rem'}}>
            Professional dermatology services with cutting-edge technology
          </p>
          <div style={{display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap'}}>
            <a href="/blog" style={{color: '#a0aec0', textDecoration: 'none'}} data-testid="footer-blog">Blog</a>
            <a href="/faq" style={{color: '#a0aec0', textDecoration: 'none'}} data-testid="footer-faq">FAQ</a>
            <a href="/shop" style={{color: '#a0aec0', textDecoration: 'none'}} data-testid="footer-shop">Shop</a>
          </div>
          <p style={{marginTop: '2rem', color: '#718096', fontSize: '0.875rem'}}>
            © 2025 DermaCare. Prototype for demonstration purposes.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
