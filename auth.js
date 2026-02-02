const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

// Register user
router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    
    // Check if user already exists
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, existingUser) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        // Insert new user
        db.run(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, password],
            function(err) {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ message: 'Error creating user' });
                }
                
                const user = {
                    id: this.lastID,
                    name,
                    email,
                    registration_date: new Date().toISOString()
                };
                
                res.json({
                    message: 'User registered successfully',
                    user
                });
            }
        );
    });
});

// Login user
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
    }
    
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        // Check password (for now accept any)
        const userWithoutPassword = {
            id: user.id,
            name: user.name,
            email: user.email,
            registration_date: user.registration_date
        };
        
        res.json({
            message: 'Login successful',
            user: userWithoutPassword
        });
    });
});

module.exports = router;