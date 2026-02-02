const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

// Get all quizzes for a course
router.get('/course/:courseId', (req, res) => {
    const courseId = req.params.courseId;
    
    db.all('SELECT * FROM quizzes WHERE course_id = ? ORDER BY id', [courseId], (err, quizzes) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(quizzes);
    });
});

// Submit quiz attempt
router.post('/submit', (req, res) => {
    const { userId, quizId, selectedAnswer, score } = req.body;
    
    if (!userId || !quizId || !selectedAnswer) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    
    db.run(
        'INSERT INTO quiz_attempts (user_id, quiz_id, selected_answer, score) VALUES (?, ?, ?, ?)',
        [userId, quizId, selectedAnswer, score || 0],
        function(err) {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Error submitting quiz' });
            }
            
            res.json({
                message: 'Quiz submitted successfully',
                attemptId: this.lastID
            });
        }
    );
});

// Get user's quiz attempts
router.get('/attempts/:userId', (req, res) => {
    const userId = req.params.userId;
    
    db.all(
        `SELECT q.*, qa.score, qa.attempt_date as date 
         FROM quiz_attempts qa 
         JOIN quizzes q ON qa.quiz_id = q.id 
         WHERE qa.user_id = ? 
         ORDER BY qa.attempt_date DESC`,
        [userId],
        (err, attempts) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Database error' });
            }
            res.json(attempts);
        }
    );
});

module.exports = router;