import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Dashboard({ user }) {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const [coursesRes, quizzesRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/enrollments/${user.id}`),
        axios.get(`http://localhost:5000/api/quizzes/attempts/${user.id}`)
      ]);
      setEnrolledCourses(coursesRes.data);
      setQuizAttempts(quizzesRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  const totalCourses = 8;
  const progressPercentage = Math.round((enrolledCourses.length / totalCourses) * 100);
  const averageScore = quizAttempts.length > 0 
    ? Math.round(quizAttempts.reduce((acc, attempt) => acc + (attempt.score || 0), 0) / quizAttempts.length)
    : 0;

  return (
    <div className="dashboard">
      <h1 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>
        <i className="fas fa-tachometer-alt"></i> Welcome to Your Dashboard, {user.name}!
      </h1>
      <p style={{ color: 'var(--accent-color)', marginBottom: '2.5rem' }}>
        Track your learning progress and achievements
      </p>
      
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3 className="card-title">
            <i className="fas fa-chart-line"></i> Learning Progress
          </h3>
          <p style={{ marginBottom: '1rem', color: 'var(--accent-color)' }}>
            Enrolled Courses: <strong>{enrolledCourses.length} / {totalCourses}</strong>
          </p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progressPercentage}%` }}></div>
          </div>
          <p style={{ marginTop: '1rem', fontSize: '1.2rem', fontWeight: '600', color: 'var(--secondary-color)' }}>
            {progressPercentage}% Complete
          </p>
        </div>

        <div className="dashboard-card">
          <h3 className="card-title">
            <i className="fas fa-trophy"></i> Quiz Performance
          </h3>
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ color: 'var(--accent-color)' }}>
              Average Score: <span style={{ 
                fontSize: '1.5rem', 
                fontWeight: '700', 
                color: averageScore >= 70 ? 'var(--success)' : averageScore >= 50 ? 'var(--warning)' : 'var(--danger)'
              }}>{averageScore}%</span>
            </p>
            <p style={{ color: 'var(--accent-color)' }}>
              Total Attempts: <strong>{quizAttempts.length}</strong>
            </p>
          </div>
          
          {quizAttempts.length > 0 ? (
            <div>
              <p style={{ marginBottom: '0.8rem', fontWeight: '500', color: 'var(--primary-color)' }}>
                Recent Results:
              </p>
              {quizAttempts.slice(0, 3).map((attempt, index) => (
                <div key={index} style={{ 
                  marginBottom: '0.8rem', 
                  padding: '0.8rem', 
                  background: 'var(--light-bg)', 
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>Quiz {index + 1}</span>
                  <span style={{ 
                    fontWeight: '600', 
                    color: attempt.score >= 70 ? 'var(--success)' : attempt.score >= 50 ? 'var(--warning)' : 'var(--danger)'
                  }}>
                    {attempt.score}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--accent-color)', fontStyle: 'italic' }}>
              No quiz attempts yet. Start learning!
            </p>
          )}
        </div>

        <div className="dashboard-card">
          <h3 className="card-title">
            <i className="fas fa-book"></i> Enrolled Courses
          </h3>
          {enrolledCourses.length > 0 ? (
            <div>
              {enrolledCourses.slice(0, 3).map((course) => (
                <div key={course.id} style={{ 
                  marginBottom: '0.8rem', 
                  padding: '0.8rem 1rem',
                  background: 'var(--light-bg)',
                  borderRadius: '8px',
                  borderLeft: '4px solid var(--secondary-color)'
                }}>
                  <Link to={`/course/${course.id}`} style={{ 
                    textDecoration: 'none', 
                    color: 'var(--primary-color)',
                    fontWeight: '500',
                    display: 'block'
                  }}>
                    <i className="fas fa-book-reader" style={{ marginRight: '10px' }}></i>
                    {course.title}
                  </Link>
                </div>
              ))}
              {enrolledCourses.length > 3 && (
                <p style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--accent-color)' }}>
                  +{enrolledCourses.length - 3} more courses
                </p>
              )}
            </div>
          ) : (
            <p style={{ color: 'var(--accent-color)', fontStyle: 'italic' }}>
              No courses enrolled yet.
            </p>
          )}
          <Link to="/courses" className="vip-btn" style={{ marginTop: '1.5rem', width: '100%', justifyContent: 'center' }}>
            <i className="fas fa-plus-circle"></i> Browse More Courses
          </Link>
        </div>

        <div className="dashboard-card">
          <h3 className="card-title">
            <i className="fas fa-bolt"></i> Quick Actions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link to="/courses" className="resource-btn" style={{background: 'var(--secondary-color)'}}>
              <i className="fas fa-play-circle"></i> Continue Learning
            </Link>
            <Link to="/courses" className="resource-btn" style={{background: 'var(--success)'}}>
              <i className="fas fa-question-circle"></i> Take New Quiz
            </Link>
            <Link to="/courses" className="resource-btn" style={{background: 'var(--warning)'}}>
              <i className="fas fa-download"></i> Download Resources
            </Link>
            <Link to="/profile" className="resource-btn" style={{background: 'var(--info)'}}>
              <i className="fas fa-user-cog"></i> Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;