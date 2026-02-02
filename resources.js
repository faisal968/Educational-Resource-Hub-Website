const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

// Get all resources for a course
router.get('/course/:courseId', (req, res) => {
    const courseId = req.params.courseId;
    
    db.all('SELECT * FROM resources WHERE course_id = ? ORDER BY id', [courseId], (err, resources) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(resources);
    });
});

module.exports = router;