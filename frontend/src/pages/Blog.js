import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { FiEdit, FiTrash2, FiInstagram, FiPlus } from 'react-icons/fi';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Blog = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [blogs, setBlogs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', image: '' });
  const [generating, setGenerating] = useState(false);
  const isAdmin = user && ['doctor', 'husband', 'developer'].includes(user.role);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(`${API}/blogs`);
      setBlogs(response.data);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    }
  };

  const createBlog = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.post(`${API}/blogs`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Blog created!');
      setShowModal(false);
      setFormData({ title: '', content: '', image: '' });
      fetchBlogs();
    } catch (error) {
      toast.error('Failed to create blog');
    }
  };

  const generateContent = async () => {
    if (!formData.title) {
      toast.error('Please enter a title first');
      return;
    }

    setGenerating(true);
    const token = localStorage.getItem('token');
    
    try {
      const response = await axios.post(`${API}/blogs/generate`, 
        { prompt: `Write a comprehensive blog post about: ${formData.title}` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setFormData({ ...formData, content: response.data.content });
      toast.success('Content generated!');
    } catch (error) {
      toast.error('Failed to generate content');
    } finally {
      setGenerating(false);
    }
  };

  const postToInstagram = async (blogId) => {
    const token = localStorage.getItem('token');
    
    try {
      await axios.post(`${API}/blogs/${blogId}/instagram`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Posted to Instagram!');
    } catch (error) {
      toast.error('Failed to post to Instagram');
    }
  };

  return (
    <div className="dashboard" data-testid="blog-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="blog-brand">DermaCare</a>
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
            <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="blog-title">
              Skin Care Blog
            </h1>
            <p style={{color: '#718096'}} data-testid="blog-subtitle">
              Expert advice and tips from dermatologists
            </p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setShowModal(true)} 
              className="btn-primary"
              style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}
              data-testid="create-blog-button"
            >
              <FiPlus /> New Post
            </button>
          )}
        </div>

        {blogs.length === 0 ? (
          <div className="dashboard-card" data-testid="no-blogs">
            <p style={{color: '#718096'}}>No blog posts yet</p>
          </div>
        ) : (
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem'}} data-testid="blogs-grid">
            {blogs.map(blog => (
              <div key={blog.id} className="dashboard-card" data-testid={`blog-post-${blog.id}`}>
                {blog.image && (
                  <img 
                    src={blog.image} 
                    alt={blog.title} 
                    style={{width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem'}}
                    data-testid={`blog-image-${blog.id}`}
                  />
                )}
                <h3 style={{marginBottom: '0.5rem'}} data-testid={`blog-title-${blog.id}`}>{blog.title}</h3>
                <p style={{color: '#718096', fontSize: '0.875rem', marginBottom: '1rem'}} data-testid={`blog-author-${blog.id}`}>
                  By {blog.author}
                </p>
                <p style={{color: '#4a5568', marginBottom: '1rem', lineHeight: '1.6'}} data-testid={`blog-content-${blog.id}`}>
                  {blog.content.substring(0, 150)}...
                </p>
                
                {isAdmin && (
                  <div style={{display: 'flex', gap: '0.5rem', marginTop: '1rem'}}>
                    <button 
                      onClick={() => postToInstagram(blog.id)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#e1306c',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.875rem'
                      }}
                      data-testid={`post-instagram-${blog.id}`}
                    >
                      <FiInstagram /> Post to IG
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Blog Modal */}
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
          data-testid="blog-modal-overlay"
        >
          <div 
            style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '16px',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '80vh',
              overflowY: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
            data-testid="blog-modal"
          >
            <h2 style={{marginBottom: '1.5rem', fontFamily: 'Spectral'}} data-testid="modal-title">Create Blog Post</h2>
            <form onSubmit={createBlog}>
              <div className="form-group">
                <label className="form-label" data-testid="modal-title-label">Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                  data-testid="modal-title-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" data-testid="modal-image-label">Image URL (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.image}
                  onChange={(e) => setFormData({...formData, image: e.target.value})}
                  placeholder="https://example.com/image.jpg"
                  data-testid="modal-image-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" data-testid="modal-content-label">Content</label>
                <button 
                  type="button"
                  onClick={generateContent}
                  disabled={generating}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    marginBottom: '0.5rem'
                  }}
                  data-testid="generate-content-button"
                >
                  {generating ? 'Generating...' : 'Magic AI Generate'}
                </button>
                <textarea
                  className="form-input"
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  required
                  data-testid="modal-content-input"
                />
              </div>

              <div style={{display: 'flex', gap: '1rem', marginTop: '1.5rem'}}>
                <button type="submit" className="btn-submit" data-testid="modal-submit-button">
                  Create Post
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

export default Blog;
