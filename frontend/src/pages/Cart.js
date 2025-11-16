import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { FiTrash2 } from 'react-icons/fi';

const Cart = () => {
  const navigate = useNavigate();
  const { user, logout, cart, removeFromCart, updateCartQuantity } = useContext(AuthContext);

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="dashboard" data-testid="cart-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="cart-brand">DermaCare</a>
          <div className="navbar-menu">
            {user && <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>}
            <button onClick={() => navigate('/shop')} className="nav-link" data-testid="nav-shop">Shop</button>
            {user ? (
              <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
            ) : (
              <button onClick={() => navigate('/login')} className="nav-btn" data-testid="nav-login">Sign In</button>
            )}
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="cart-title">
          Shopping Cart
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="cart-subtitle">
          {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart
        </p>

        {cart.length === 0 ? (
          <div className="dashboard-card" data-testid="empty-cart">
            <p style={{color: '#718096', marginBottom: '1rem'}}>Your cart is empty</p>
            <button className="btn-primary" onClick={() => navigate('/shop')} data-testid="continue-shopping-empty">
              Continue Shopping
            </button>
          </div>
        ) : (
          <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem'}} data-testid="cart-content">
            {/* Cart Items */}
            <div>
              {cart.map(item => (
                <div 
                  key={item.id} 
                  className="dashboard-card" 
                  style={{display: 'flex', gap: '1.5rem', marginBottom: '1rem'}}
                  data-testid={`cart-item-${item.id}`}
                >
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    style={{width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px'}}
                    data-testid={`cart-item-image-${item.id}`}
                  />
                  <div style={{flex: 1}}>
                    <h3 style={{marginBottom: '0.5rem'}} data-testid={`cart-item-name-${item.id}`}>{item.name}</h3>
                    <p style={{color: '#667eea', fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem'}} data-testid={`cart-item-price-${item.id}`}>
                      ₹{item.price}
                    </p>
                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                        <button 
                          onClick={() => updateCartQuantity(item.id, Math.max(1, item.quantity - 1))}
                          style={{
                            width: '32px',
                            height: '32px',
                            border: '1px solid #e2e8f0',
                            background: 'white',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 700
                          }}
                          data-testid={`decrease-quantity-${item.id}`}
                        >
                          -
                        </button>
                        <span style={{minWidth: '30px', textAlign: 'center', fontWeight: 600}} data-testid={`quantity-${item.id}`}>
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          style={{
                            width: '32px',
                            height: '32px',
                            border: '1px solid #e2e8f0',
                            background: 'white',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 700
                          }}
                          data-testid={`increase-quantity-${item.id}`}
                        >
                          +
                        </button>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#f56565',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                        data-testid={`remove-item-${item.id}`}
                      >
                        <FiTrash2 /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div>
              <div className="dashboard-card" data-testid="order-summary">
                <h3 style={{marginBottom: '1.5rem'}}>Order Summary</h3>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem'}}>
                  <span style={{color: '#718096'}}>Subtotal</span>
                  <span data-testid="subtotal">₹{total.toFixed(2)}</span>
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem'}}>
                  <span style={{color: '#718096'}}>Shipping</span>
                  <span data-testid="shipping">Free</span>
                </div>
                <hr style={{margin: '1rem 0', border: 'none', borderTop: '1px solid #e2e8f0'}} />
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem'}}>
                  <span style={{fontWeight: 700, fontSize: '1.25rem'}}>Total</span>
                  <span style={{fontWeight: 700, fontSize: '1.25rem', color: '#667eea'}} data-testid="total">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
                <button 
                  className="btn-submit" 
                  onClick={() => user ? navigate('/checkout') : navigate('/login')}
                  data-testid="checkout-button"
                >
                  {user ? 'Proceed to Checkout' : 'Sign in to Checkout'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
