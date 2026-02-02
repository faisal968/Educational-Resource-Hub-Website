import React from 'react';
import { Link } from 'react-router-dom';

function Header({ user, onLogout, onLoginClick }) {
  return (
    <header className="vip-header">
      <nav className="nav-container">
        <Link to="/" className="logo">
          <i className="fas fa-graduation-cap"></i>
          EduHub
        </Link>
        
        <div className="nav-links">
          <Link to="/" className="nav-link">
            <i className="fas fa-home"></i> Home
          </Link>
          <Link to="/courses" className="nav-link">
            <i className="fas fa-book"></i> Courses
          </Link>
          
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">
                <i className="fas fa-chart-line"></i> Dashboard
              </Link>
              <Link to="/profile" className="nav-link">
                <i className="fas fa-user"></i> Profile
              </Link>
              <button onClick={onLogout} className="auth-btn">
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
              <span className="welcome-text">
                <i className="fas fa-user-circle"></i> Welcome, {user.name}!
              </span>
            </>
          ) : (
            <button onClick={onLoginClick} className="auth-btn">
              <i className="fas fa-sign-in-alt"></i> Login/Register
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Header;