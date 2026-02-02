const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

// Enroll in course
router.post('/enroll', (req, res) => {
    const { userId, courseId } = req.body;
    
    if (!userId || !courseId) {
        return res.status(400).json({ message: 'User ID and Course ID are required' });
    }
    
    // Check if already enrolled
    db.get(
        'SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?',
        [userId, courseId],
        (err, existing) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Database error' });
            }
            
            if (existing) {
                return res.status(400).json({ message: 'Already enrolled in this course' });
            }
            
            // Enroll user
            db.run(
                'INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)',
                [userId, courseId],
                function(err) {
                    if (err) {
                        console.error('Database error:', err);
                        return res.status(500).json({ message: 'Error enrolling in course' });
                    }
                    
                    res.json({
                        message: 'Successfully enrolled in course',
                        enrollmentId: this.lastID
                    });
                }
            );
        }
    );
});

// Get user's enrolled courses
router.get('/:userId', (req, res) => {
    const userId = req.params.userId;
    
    db.all(
        `SELECT c.* FROM courses c 
         JOIN enrollments e ON c.id = e.course_id 
         WHERE e.user_id = ?`,
        [userId],
        (err, courses) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Database error' });
            }
            res.json(courses);
        }
    );
});

// Check enrollment status
router.get('/:userId/:courseId', (req, res) => {
    const { userId, courseId } = req.params;
    
    db.get(
        'SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?',
        [userId, courseId],
        (err, enrollment) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Database error' });
            }
            
            res.json({ enrolled: !!enrollment });
        }
    );
});

module.exports = router;