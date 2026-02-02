import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import ResourceCard from '../components/ResourceCard';
import Quiz from '../components/Quiz';

function CourseDetail({ user, triggerAuth }) {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [resources, setResources] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    fetchCourseDetails();
    checkEnrollment();
  }, [id, user]);

  const fetchCourseDetails = async () => {
    try {
      const [courseRes, resourcesRes, quizzesRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/courses/${id}`),
        axios.get(`http://localhost:5000/api/resources/course/${id}`),
        axios.get(`http://localhost:5000/api/quizzes/course/${id}`)
      ]);
      setCourse(courseRes.data);
      setResources(resourcesRes.data);
      setQuizzes(quizzesRes.data);
    } catch (error) {
      console.error('Error fetching course details:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    if (user) {
      try {
        const response = await axios.get(`http://localhost:5000/api/enrollments/${user.id}/${id}`);
        setEnrolled(response.data.enrolled);
      } catch (error) {
        console.error('Error checking enrollment:', error);
      }
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      triggerAuth('register', () => enrollCourse());
    } else {
      await enrollCourse();
    }
  };

  const enrollCourse = async () => {
    try {
      await axios.post('http://localhost:5000/api/enrollments/enroll', {
        userId: user.id,
        courseId: id
      });
      setEnrolled(true);
      alert('🎉 Successfully enrolled in the course! You can now access all resources and quizzes.');
    } catch (error) {
      alert(error.response?.data?.message || 'Error enrolling in course');
    }
  };

  if (loading) return <div className="loading">Loading course details...</div>;
  if (!course) return <div className="error">Course not found</div>;

  return (
    <div className="course-detail">
      <div className="course-header">
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{course.title}</h1>
        <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '2rem' }}>{course.description}</p>
        <button 
          className="vip-btn"
          onClick={handleEnroll}
          style={{ 
            padding: '1rem 2.5rem',
            fontSize: '1.1rem',
            background: enrolled 
              ? 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)' 
              : 'linear-gradient(135deg, var(--secondary-color) 0%, var(--primary-color) 100%)'
          }}
        >
          <i className={enrolled ? 'fas fa-check-circle' : 'fas fa-bookmark'}></i> 
          {enrolled ? '✓ Enrolled' : 'Enroll Now - FREE'}
        </button>
        
        {!enrolled && (
          <p style={{ marginTop: '1rem', opacity: 0.8, fontSize: '0.9rem' }}>
            <i className="fas fa-info-circle"></i> Enroll to access all resources and quizzes
          </p>
        )}
      </div>

      <div className="tabs-container">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <i className="fas fa-info-circle"></i> Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'resources' ? 'active' : ''}`}
          onClick={() => setActiveTab('resources')}
        >
          <i className="fas fa-download"></i> Resources ({resources.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'quizzes' ? 'active' : ''}`}
          onClick={() => setActiveTab('quizzes')}
        >
          <i className="fas fa-question-circle"></i> Quizzes ({quizzes.length})
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="overview">
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
            <i className="fas fa-book-open"></i> Course Overview
          </h2>
          <p style={{ lineHeight: '1.8', marginBottom: '2rem', fontSize: '1.1rem' }}>
            This comprehensive course covers all fundamental aspects of <strong>{course.title}</strong>. 
            You'll learn through interactive lessons, hands-on projects, and assessments 
            designed to reinforce your understanding.
          </p>
          
          <h3 style={{ marginBottom: '1rem', color: 'var(--secondary-color)' }}>
            <i className="fas fa-graduation-cap"></i> What You'll Learn
          </h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '1.2rem',
            margin: '1.5rem 0 2.5rem 0'
          }}>
            <div style={{ 
              padding: '1.5rem', 
              background: 'var(--light-bg)', 
              borderRadius: '10px',
              borderLeft: '4px solid var(--secondary-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <i className="fas fa-check-circle" style={{ color: 'var(--success)' }}></i>
                <strong>Fundamental Concepts</strong>
              </div>
              <p style={{ color: 'var(--accent-color)' }}>Core principles and theoretical foundations</p>
            </div>
            <div style={{ 
              padding: '1.5rem', 
              background: 'var(--light-bg)', 
              borderRadius: '10px',
              borderLeft: '4px solid var(--info)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <i className="fas fa-check-circle" style={{ color: 'var(--info)' }}></i>
                <strong>Practical Skills</strong>
              </div>
              <p style={{ color: 'var(--accent-color)' }}>Hands-on implementation and real-world applications</p>
            </div>
            <div style={{ 
              padding: '1.5rem', 
              background: 'var(--light-bg)', 
              borderRadius: '10px',
              borderLeft: '4px solid var(--warning)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <i className="fas fa-check-circle" style={{ color: 'var(--warning)' }}></i>
                <strong>Best Practices</strong>
              </div>
              <p style={{ color: 'var(--accent-color)' }}>Industry standards and professional methodologies</p>
            </div>
            <div style={{ 
              padding: '1.5rem', 
              background: 'var(--light-bg)', 
              borderRadius: '10px',
              borderLeft: '4px solid var(--success)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <i className="fas fa-check-circle" style={{ color: 'var(--success)' }}></i>
                <strong>Project Experience</strong>
              </div>
              <p style={{ color: 'var(--accent-color)' }}>Build real projects to showcase in your portfolio</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="resources-section">
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
            <i className="fas fa-download"></i> Learning Resources
          </h2>
          <p style={{ color: 'var(--accent-color)', marginBottom: '2rem', fontSize: '1.1rem' }}>
            Access premium learning materials including PDFs, videos, and external resources.
            {!enrolled && ' Enroll in the course to access all resources.'}
          </p>
          
          {resources.length > 0 ? (
            <div className="resource-grid">
              {resources.map(resource => (
                <ResourceCard 
                  key={resource.id}
                  resource={resource}
                  user={user}
                  triggerAuth={triggerAuth}
                />
              ))}
            </div>
          ) : (
            <div className="loading">
              <i className="fas fa-folder-open" style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--accent-color)' }}></i>
              <p>No resources available for this course yet.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'quizzes' && (
        <div className="quizzes-section">
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
            <i className="fas fa-question-circle"></i> Course Quizzes
          </h2>
          <p style={{ color: 'var(--accent-color)', marginBottom: '2rem', fontSize: '1.1rem' }}>
            Test your knowledge with these interactive quizzes. 
            {!user && ' Login to attempt quizzes.'}
            {user && !enrolled && ' Enroll in the course to access quizzes.'}
          </p>
          
          {quizzes.length > 0 ? (
            <Quiz 
              quiz={quizzes}
              user={user}
              triggerAuth={triggerAuth}
            />
          ) : (
            <div className="loading">
              <i className="fas fa-question" style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--accent-color)' }}></i>
              <p>No quizzes available for this course yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CourseDetail;