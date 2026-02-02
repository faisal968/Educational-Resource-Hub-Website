import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import Profile from './pages/Profile';
import AuthModal from './components/AuthModal';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const triggerAuth = (mode = 'login', actionCallback = null) => {
    setAuthMode(mode);
    setShowAuthModal(true);
    // Store the action to perform after auth
    if (actionCallback) {
      localStorage.setItem('pendingAction', JSON.stringify(actionCallback.toString()));
    }
  };

  return (
    <Router>
      <div className="App">
        <Header user={user} onLogout={handleLogout} onLoginClick={() => triggerAuth('login')} />
        
        <AuthModal 
          show={showAuthModal} 
          mode={authMode} 
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={handleAuthSuccess}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home user={user} triggerAuth={triggerAuth} />} />
            <Route path="/courses" element={<CourseList user={user} triggerAuth={triggerAuth} />} />
            <Route path="/course/:id" element={<CourseDetail user={user} triggerAuth={triggerAuth} />} />
            <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/" />} />
            <Route path="/profile" element={user ? <Profile user={user} /> : <Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="vip-footer">
  <div className="footer-content">
    {/* Logo & Description Section */}
    <div className="footer-section">
      <div className="footer-logo">
        <i className="fas fa-graduation-cap"></i>
        <span>EDU-HUB</span>
      </div>
      <p className="footer-tagline">
        Premium Educational Platform for Computer Science Students. 
        Transform your skills with industry-leading courses and resources.
      </p>
      <div className="social-links">
        <a href="#" className="social-link" aria-label="Facebook">
          <i className="fab fa-facebook-f"></i>
        </a>
        <a href="#" className="social-link" aria-label="Twitter">
          <i className="fab fa-twitter"></i>
        </a>
        <a href="#" className="social-link" aria-label="LinkedIn">
          <i className="fab fa-linkedin-in"></i>
        </a>
        <a href="#" className="social-link" aria-label="Instagram">
          <i className="fab fa-instagram"></i>
        </a>
        <a href="#" className="social-link" aria-label="YouTube">
          <i className="fab fa-youtube"></i>
        </a>
      </div>
    </div>

    {/* Quick Links */}
    <div className="footer-section">
      <h3 className="footer-section-title">Quick Links</h3>
      <ul className="footer-links-list">
        <li className="footer-link-item">
          <a href="/courses" className="footer-link">
            <i className="fas fa-book"></i> All Courses
          </a>
        </li>
        <li className="footer-link-item">
          <a href="/dashboard" className="footer-link">
            <i className="fas fa-tachometer-alt"></i> Dashboard
          </a>
        </li>
        <li className="footer-link-item">
          <a href="/profile" className="footer-link">
            <i className="fas fa-user"></i> My Profile
          </a>
        </li>
        <li className="footer-link-item">
          <a href="#" className="footer-link">
            <i className="fas fa-certificate"></i> Certifications
          </a>
        </li>
        <li className="footer-link-item">
          <a href="#" className="footer-link">
            <i className="fas fa-question-circle"></i> Help Center
          </a>
        </li>
      </ul>
    </div>

    {/* Contact Info */}
    <div className="footer-section">
      <h3 className="footer-section-title">Contact Us</h3>
      <div className="contact-info">
        <div className="contact-item">
          <i className="fas fa-map-marker-alt"></i>
          <span>123 Tech Street, Silicon Valley, CA</span>
        </div>
        <div className="contact-item">
          <i className="fas fa-phone"></i>
          <span>+1 (555) 123-4567</span>
        </div>
        <div className="contact-item">
          <i className="fas fa-envelope"></i>
          <span>support@eduhub.com</span>
        </div>
        <div className="contact-item">
          <i className="fas fa-clock"></i>
          <span>24/7 Support Available</span>
        </div>
      </div>
    </div>

    {/* Newsletter */}
    <div className="footer-section">
      <h3 className="footer-section-title">Stay Updated</h3>
      <p className="footer-tagline">Subscribe to our newsletter for latest course updates and tech insights.</p>
      <form className="newsletter-form">
        <input 
          type="email" 
          className="newsletter-input" 
          placeholder="Enter your email"
          required
        />
        <button type="submit" className="newsletter-btn">
          <i className="fas fa-paper-plane"></i> Subscribe
        </button>
      </form>
    </div>
  </div>

  <div className="footer-bottom">
    <p className="copyright">
      © 2026 <strong>Educational Hub Resource</strong>. All rights reserved. 
      Platform for Computer Science Students
    </p>
    <div className="footer-badges">
      <span className="badge">
        <i className="fas fa-shield-alt"></i> SSL Secured
      </span>
      <span className="badge">
        <i className="fas fa-award"></i> Premium Quality
      </span>
      <span className="badge">
        <i className="fas fa-users"></i> 50,000+ Students
      </span>
    </div>
  </div>

  <a href="#" className="back-to-top" aria-label="Back to top">
    <i className="fas fa-chevron-up"></i>
  </a>
</footer>
      </div>
    </Router>
  );
}

export default App;