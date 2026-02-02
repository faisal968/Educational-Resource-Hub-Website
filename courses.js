const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

// Get all courses
router.get('/', (req, res) => {
    db.all('SELECT * FROM courses ORDER BY created_at DESC', [], (err, courses) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(courses);
    });
});

// Get single course
router.get('/:id', (req, res) => {
    const courseId = req.params.id;
    
    db.get('SELECT * FROM courses WHERE id = ?', [courseId], (err, course) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        
        res.json(course);
    });
});

// Get courses by category
router.get('/category/:category', (req, res) => {
    const category = req.params.category;
    
    db.all('SELECT * FROM courses WHERE category = ?', [category], (err, courses) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(courses);
    });
});

module.exports = router;