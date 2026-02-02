const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database initialization
const { initializeDatabase, db } = require('./database/db');
initializeDatabase();

// ====================
// AUTHENTICATION ROUTES
// ====================

// Register user
app.post('/api/auth/register', (req, res) => {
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
        
        // Insert new user (for now without hashing)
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
app.post('/api/auth/login', (req, res) => {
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
        
        // For now, accept any password (we'll add bcrypt later)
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

// ====================
// COURSE ROUTES
// ====================

// Get all courses
app.get('/api/courses', (req, res) => {
    db.all('SELECT * FROM courses ORDER BY created_at DESC', [], (err, courses) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(courses);
    });
});

// Get single course
app.get('/api/courses/:id', (req, res) => {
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

// ====================
// RESOURCE ROUTES
// ====================

// Get course resources
app.get('/api/resources/course/:courseId', (req, res) => {
    const courseId = req.params.courseId;
    
    db.all('SELECT * FROM resources WHERE course_id = ?', [courseId], (err, resources) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(resources);
    });
});

// ====================
// QUIZ ROUTES
// ====================

// Get course quizzes
app.get('/api/quizzes/course/:courseId', (req, res) => {
    const courseId = req.params.courseId;
    
    db.all('SELECT * FROM quizzes WHERE course_id = ?', [courseId], (err, quizzes) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(quizzes);
    });
});

// Submit quiz attempt
app.post('/api/quizzes/submit', (req, res) => {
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
app.get('/api/quizzes/attempts/:userId', (req, res) => {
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

// ====================
// ENROLLMENT ROUTES
// ====================

// Enroll in course
app.post('/api/enrollments/enroll', (req, res) => {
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
app.get('/api/enrollments/:userId', (req, res) => {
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
app.get('/api/enrollments/:userId/:courseId', (req, res) => {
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

// ====================
// USER ROUTES
// ====================

// Get all users (for admin to see registered users)
app.get('/api/users', (req, res) => {
    db.all('SELECT id, name, email, registration_date FROM users ORDER BY registration_date DESC', [], (err, users) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(users);
    });
});

// Get user by ID
app.get('/api/users/:id', (req, res) => {
    const userId = req.params.id;
    
    db.get('SELECT id, name, email, registration_date FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json(user);
    });
});

// Get user profile with statistics
app.get('/api/users/:id/profile', (req, res) => {
    const userId = req.params.id;
    
    db.get(
        `SELECT 
            u.id, 
            u.name, 
            u.email, 
            u.registration_date,
            COUNT(DISTINCT e.course_id) as enrolled_courses,
            COUNT(DISTINCT qa.quiz_id) as quizzes_taken,
            COALESCE(AVG(qa.score), 0) as average_score
        FROM users u
        LEFT JOIN enrollments e ON u.id = e.user_id
        LEFT JOIN quiz_attempts qa ON u.id = qa.user_id
        WHERE u.id = ?
        GROUP BY u.id`,
        [userId],
        (err, user) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Database error' });
            }
            
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            
            res.json(user);
        }
    );
});

// ====================
// ADMIN ROUTES
// ====================

// Get all enrollments (admin only)
app.get('/api/admin/enrollments', (req, res) => {
    db.all(
        `SELECT 
            e.*,
            u.name as user_name,
            u.email as user_email,
            c.title as course_title
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        JOIN courses c ON e.course_id = c.id
        ORDER BY e.enrollment_date DESC`,
        [],
        (err, enrollments) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Database error' });
            }
            res.json(enrollments);
        }
    );
});

// Get all quiz attempts (admin only)
app.get('/api/admin/quiz-attempts', (req, res) => {
    db.all(
        `SELECT 
            qa.*,
            u.name as user_name,
            u.email as user_email,
            q.question,
            q.title as quiz_title,
            c.title as course_title
        FROM quiz_attempts qa
        JOIN users u ON qa.user_id = u.id
        JOIN quizzes q ON qa.quiz_id = q.id
        JOIN courses c ON q.course_id = c.id
        ORDER BY qa.attempt_date DESC`,
        [],
        (err, attempts) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Database error' });
            }
            res.json(attempts);
        }
    );
});

// ====================
// TEST & INFO ROUTES
// ====================

// Simple test route
app.get('/api/test', (req, res) => {
    res.json({ 
        message: '✅ Educational Hub Backend is running!',
        timestamp: new Date().toISOString(),
        status: 'operational',
        version: '1.0.0'
    });
});

// Get API info
app.get('/api/info', (req, res) => {
    res.json({
        name: 'Educational Hub API',
        version: '1.0.0',
        description: 'Backend API for Educational Hub Learning Platform',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login'
            },
            courses: {
                getAll: 'GET /api/courses',
                getSingle: 'GET /api/courses/:id'
            },
            resources: {
                getByCourse: 'GET /api/resources/course/:courseId'
            },
            quizzes: {
                getByCourse: 'GET /api/quizzes/course/:courseId',
                submit: 'POST /api/quizzes/submit',
                getAttempts: 'GET /api/quizzes/attempts/:userId'
            },
            enrollments: {
                enroll: 'POST /api/enrollments/enroll',
                getUserCourses: 'GET /api/enrollments/:userId',
                checkEnrollment: 'GET /api/enrollments/:userId/:courseId'
            },
            users: {
                getAll: 'GET /api/users',
                getSingle: 'GET /api/users/:id',
                getProfile: 'GET /api/users/:id/profile'
            }
        }
    });
});

// 404 handler
app.use('/api/*', (req, res) => {
    res.status(404).json({ 
        message: 'API endpoint not found',
        error: 'Not Found',
        statusCode: 404
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ 
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Educational Hub Backend Server Started`);
    console.log(`=========================================`);
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`✅ Database initialized with sample data`);
    console.log(`\n📚 Available API Endpoints:`);
    console.log(`   🔗 Test: http://localhost:${PORT}/api/test`);
    console.log(`   🔗 Courses: http://localhost:${PORT}/api/courses`);
    console.log(`   🔗 Users: http://localhost:${PORT}/api/users`);
    console.log(`   🔗 API Info: http://localhost:${PORT}/api/info`);
    console.log(`\n🔑 Test Admin Credentials:`);
    console.log(`   📧 Email: admin@example.com`);
    console.log(`   🔑 Password: admin123`);
    console.log(`\n⚡ Ready to accept connections...\n`);
});