import React from 'react';
import { Link } from 'react-router-dom';

function Home({ user, triggerAuth }) {
  const featuredCourses = [
    {
      id: 1,
      title: 'Data Structures & Algorithms',
      description: 'Master fundamental data structures and algorithms for efficient problem-solving.',
      icon: 'fas fa-code'
    },
    {
      id: 2,
      title: 'Web Development',
      description: 'Full-stack web development with modern frameworks and best practices.',
      icon: 'fas fa-laptop-code'
    },
    {
      id: 3,
      title: 'Machine Learning',
      description: 'Introduction to ML algorithms, neural networks, and AI concepts.',
      icon: 'fas fa-brain'
    }
  ];

  const handleGetStarted = () => {
    if (!user) {
      triggerAuth('register');
    }
  };

  return (
    <div className="home">
      <section className="vip-hero">
        <h1 className="hero-title">Welcome to Educational Hub</h1>
        <p className="hero-subtitle">
          Your premier destination for Computer Science education. Access courses, resources, 
          and quizzes designed to elevate your skills - completely FREE!
        </p>
        <button 
          onClick={handleGetStarted}
          className="hero-btn"
        >
          <i className="fas fa-rocket"></i> {user ? 'Continue Learning' : 'Start Learning Free'}
        </button>
      </section>

      <section className="features">
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary-color)', fontSize: '2.2rem' }}>
          Why Choose Our Platform?
        </h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-book-open"></i>
            </div>
            <h3 className="feature-title">Comprehensive Courses</h3>
            <p className="feature-description">Learn from beginner to advanced levels with structured curriculum</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-question-circle"></i>
            </div>
            <h3 className="feature-title">Interactive Quizzes</h3>
            <p className="feature-description">Test your knowledge with immediate feedback and progress tracking</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-download"></i>
            </div>
            <h3 className="feature-title">Free Resources</h3>
            <p className="feature-description">Access premium PDFs, videos, and external learning materials for FREE</p>
          </div>
        </div>
      </section>

      <section className="featured-courses">
        <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary-color)', fontSize: '2rem' }}>
          <i className="fas fa-star"></i> Featured Courses
        </h2>
        <div className="course-grid">
          {featuredCourses.map(course => (
            <div key={course.id} className="vip-course-card">
              <div className="course-content">
                <div style={{ fontSize: '2.5rem', color: 'var(--secondary-color)', marginBottom: '1rem' }}>
                  <i className={course.icon}></i>
                </div>
                <h3 className="course-title">{course.title}</h3>
                <p className="course-description">{course.description}</p>
                <Link to={`/course/${course.id}`}>
                  <button className="enroll-btn">
                    <i className="fas fa-eye"></i> View Course
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/courses" className="vip-btn" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}>
            <i className="fas fa-arrow-right"></i> View All Courses
          </Link>
        </div>
      </section>

      <section className="feature-card" style={{ marginTop: '4rem', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>Ready to Advance Your Career?</h2>
        <p style={{ marginBottom: '2rem', color: 'var(--accent-color)', fontSize: '1.1rem' }}>
          Join thousands of students who have transformed their skills with our platform.
        </p>
        <button 
          onClick={handleGetStarted}
          className="vip-btn"
          style={{ padding: '1.2rem 3.5rem', fontSize: '1.2rem' }}
        >
          <i className="fas fa-user-plus"></i> {user ? 'Go to Dashboard' : 'Enroll Now - Free'}
        </button>
      </section>
    </div>
  );
}

export default Home;