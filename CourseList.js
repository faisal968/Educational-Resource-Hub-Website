import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function CourseList({ user, triggerAuth }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollClick = (courseId, e) => {
    e.preventDefault();
    if (!user) {
      triggerAuth('register', () => enrollCourse(courseId));
    } else {
      enrollCourse(courseId);
    }
  };

  const enrollCourse = async (courseId) => {
    try {
      await axios.post('http://localhost:5000/api/enrollments/enroll', {
        userId: user.id,
        courseId
      });
      alert('Successfully enrolled in the course!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error enrolling in course');
    }
  };

  if (loading) return <div className="loading">Loading courses...</div>;

  return (
    <div className="course-list">
      <h1>Computer Science Courses</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>
        Browse our comprehensive collection of computer science courses. 
        Enroll to access resources, videos, and quizzes.
      </p>
      
      <div className="course-grid">
        {courses.map(course => (
          <div key={course.id} className="course-card">
            <img 
              src={course.image || `https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=500&q=${course.id}`} 
              alt={course.title} 
              className="course-image" 
            />
            <div className="course-content">
              <h3 className="course-title">{course.title}</h3>
              <p className="course-description">{course.description}</p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Link to={`/course/${course.id}`}>
                  <button className="enroll-btn" style={{ background: '#4CAF50' }}>
                    View Details
                  </button>
                </Link>
                <button 
                  className="enroll-btn"
                  onClick={(e) => handleEnrollClick(course.id, e)}
                >
                  Enroll Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CourseList;