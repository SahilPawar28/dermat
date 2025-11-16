import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { FiShoppingCart } from 'react-icons/fi';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Shop = () => {
  const navigate = useNavigate();
  const { user, logout, cart, addToCart } = useContext(AuthContext);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success('Added to cart!');
  };

  return (
    <div className="dashboard" data-testid="shop-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="shop-brand">DermaCare</a>
          <div className="navbar-menu">
            {user && <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>}
            <button onClick={() => navigate('/shop')} className="nav-link" data-testid="nav-shop">Shop</button>
            <button 
              onClick={() => navigate('/cart')} 
              className="nav-link" 
              style={{position: 'relative'}}
              data-testid="nav-cart"
            >
              <FiShoppingCart size={20} />
              {cart.length > 0 && <span className="cart-badge" data-testid="cart-badge-shop">{cart.length}</span>}
            </button>
            {user ? (
              <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
            ) : (
              <button onClick={() => navigate('/login')} className="nav-btn" data-testid="nav-login">Sign In</button>
            )}
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="shop-title">
          Premium Skincare Products
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="shop-subtitle">
          Dermatologist-approved products for healthy skin
        </p>

        {products.length === 0 ? (
          <div className="dashboard-card" data-testid="no-products">
            <p style={{color: '#718096'}}>No products available</p>
          </div>
        ) : (
          <div className="product-grid" data-testid="products-grid">
            {products.map(product => (
              <div key={product.id} className="product-card" data-testid={`product-card-${product.id}`}>
                <img src={product.image} alt={product.name} className="product-image" data-testid={`product-image-${product.id}`} />
                <div className="product-info">
                  <h3 className="product-name" data-testid={`product-name-${product.id}`}>{product.name}</h3>
                  <p style={{color: '#718096', fontSize: '0.875rem', marginBottom: '0.5rem'}} data-testid={`product-category-${product.id}`}>
                    {product.category}
                  </p>
                  <p style={{color: '#718096', marginBottom: '1rem'}} data-testid={`product-description-${product.id}`}>
                    {product.description}
                  </p>
                  <div className="product-price" data-testid={`product-price-${product.id}`}>₹{product.price}</div>
                  <button 
                    className="btn-add-cart" 
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    data-testid={`add-to-cart-${product.id}`}
                  >
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
