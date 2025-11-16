import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Checkout = () => {
  const navigate = useNavigate();
  const { user, logout, cart, clearCart } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem('token');
    
    try {
      // Create order
      const orderResponse = await axios.post(`${API}/orders`, {
        items: cart.map(item => ({
          product_id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        total: total
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const orderId = orderResponse.data.id;

      // Process payment (mock)
      setPaymentProcessing(true);
      setTimeout(async () => {
        try {
          await axios.post(`${API}/orders/${orderId}/payment`, {}, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          toast.success('Payment successful! Order placed.');
          clearCart();
          navigate('/dashboard');
        } catch (error) {
          toast.error('Payment failed. Please try again.');
        } finally {
          setPaymentProcessing(false);
        }
      }, 2000);
    } catch (error) {
      toast.error('Checkout failed');
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    navigate('/shop');
    return null;
  }

  return (
    <div className="dashboard" data-testid="checkout-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="checkout-brand">DermaCare</a>
          <div className="navbar-menu">
            <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>
            <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="checkout-title">
          Checkout
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="checkout-subtitle">
          Complete your order
        </p>

        <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem'}}>
          {/* Checkout Form */}
          <form onSubmit={handleCheckout} data-testid="checkout-form">
            <div className="dashboard-card">
              <h2 style={{marginBottom: '1.5rem', fontFamily: 'Spectral'}}>Billing Information</h2>
              
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-input" defaultValue={user?.name} required data-testid="billing-name" />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" defaultValue={user?.email} required data-testid="billing-email" />
              </div>

              <div className="form-group">
                <label className="form-label">Phone</label>
                <input type="tel" className="form-input" required data-testid="billing-phone" />
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea className="form-input" rows={3} required data-testid="billing-address" />
              </div>

              <h2 style={{marginTop: '2rem', marginBottom: '1.5rem', fontFamily: 'Spectral'}}>Payment Method</h2>
              
              <div style={{
                padding: '1rem',
                background: '#f7fafc',
                borderRadius: '8px',
                border: '2px solid #667eea',
                marginBottom: '1rem'
              }} data-testid="payment-method">
                <strong>Razorpay (Mock)</strong>
                <p style={{color: '#718096', fontSize: '0.875rem', marginTop: '0.25rem'}}>
                  Test payment gateway - No real charges
                </p>
              </div>

              <button 
                type="submit" 
                className="btn-submit" 
                disabled={loading || paymentProcessing}
                data-testid="place-order-button"
              >
                {paymentProcessing ? 'Processing Payment...' : loading ? 'Creating Order...' : 'Place Order'}
              </button>
            </div>
          </form>

          {/* Order Summary */}
          <div>
            <div className="dashboard-card" data-testid="checkout-summary">
              <h3 style={{marginBottom: '1.5rem'}}>Order Summary</h3>
              
              <div style={{maxHeight: '300px', overflowY: 'auto', marginBottom: '1rem'}}>
                {cart.map(item => (
                  <div 
                    key={item.id} 
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '0.75rem',
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid #e2e8f0'
                    }}
                    data-testid={`summary-item-${item.id}`}
                  >
                    <div>
                      <div style={{fontWeight: 600}}>{item.name}</div>
                      <div style={{fontSize: '0.875rem', color: '#718096'}}>Qty: {item.quantity}</div>
                    </div>
                    <div style={{fontWeight: 600}} data-testid={`summary-item-total-${item.id}`}>
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem'}}>
                <span style={{color: '#718096'}}>Subtotal</span>
                <span data-testid="summary-subtotal">₹{total.toFixed(2)}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem'}}>
                <span style={{color: '#718096'}}>Shipping</span>
                <span data-testid="summary-shipping">Free</span>
              </div>
              <hr style={{margin: '1rem 0', border: 'none', borderTop: '2px solid #e2e8f0'}} />
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span style={{fontWeight: 700, fontSize: '1.25rem'}}>Total</span>
                <span style={{fontWeight: 700, fontSize: '1.25rem', color: '#667eea'}} data-testid="summary-total">
                  ₹{total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
