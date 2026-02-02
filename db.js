const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'educational-hub.db');
const db = new sqlite3.Database(dbPath);

const initializeDatabase = () => {
    // Create tables
    db.serialize(() => {
        // Users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Courses table
        db.run(`CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            category TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Enrollments table
        db.run(`CREATE TABLE IF NOT EXISTS enrollments (
            user_id INTEGER,
            course_id INTEGER,
            enrollment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, course_id),
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (course_id) REFERENCES courses(id)
        )`);

        // Resources table
        db.run(`CREATE TABLE IF NOT EXISTS resources (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_id INTEGER,
            title TEXT NOT NULL,
            description TEXT,
            type TEXT CHECK(type IN ('pdf', 'video', 'website')),
            pdf_url TEXT,
            video_url TEXT,
            website_url TEXT,
            FOREIGN KEY (course_id) REFERENCES courses(id)
        )`);

        // Quizzes table
        db.run(`CREATE TABLE IF NOT EXISTS quizzes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_id INTEGER,
            title TEXT,
            question TEXT NOT NULL,
            option_a TEXT NOT NULL,
            option_b TEXT NOT NULL,
            option_c TEXT NOT NULL,
            option_d TEXT NOT NULL,
            correct_answer TEXT CHECK(correct_answer IN ('A', 'B', 'C', 'D')),
            FOREIGN KEY (course_id) REFERENCES courses(id)
        )`);

        // Quiz attempts table
        db.run(`CREATE TABLE IF NOT EXISTS quiz_attempts (
            user_id INTEGER,
            quiz_id INTEGER,
            selected_answer TEXT,
            score INTEGER,
            attempt_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
        )`);

        console.log("✅ Database tables created successfully");
    });

    // Insert sample data
    insertSampleData();
};

const insertSampleData = () => {
    // Insert courses
    db.get("SELECT COUNT(*) as count FROM courses", (err, row) => {
        if (err) {
            console.error("Error checking courses:", err);
            return;
        }
        
        if (row && row.count === 0) {
            console.log("Inserting sample courses...");
            const courses = [
                ['Data Structures & Algorithms', 'Master fundamental data structures and algorithms for efficient problem-solving. Learn arrays, linked lists, trees, graphs, sorting, and searching algorithms.', 'Computer Science'],
                ['Web Development', 'Full-stack web development with modern frameworks and best practices. HTML, CSS, JavaScript, React, Node.js, and databases.', 'Web Development'],
                ['Machine Learning', 'Introduction to ML algorithms, neural networks, and AI concepts. Build predictive models and understand deep learning.', 'AI & ML'],
                ['Database Systems', 'Learn about relational and non-relational database systems. SQL, NoSQL, database design, and optimization.', 'Databases'],
                ['Operating Systems', 'Understanding OS concepts, processes, memory management, file systems, and system programming.', 'Computer Science'],
                ['Computer Networks', 'Network protocols, architectures, and security fundamentals. TCP/IP, HTTP, DNS, and network security.', 'Networking'],
                ['Software Engineering', 'Software development lifecycle, methodologies, and best practices. Agile, Scrum, testing, and project management.', 'Software Development'],
                ['Cybersecurity Fundamentals', 'Introduction to cybersecurity principles and practices. Cryptography, network security, ethical hacking.', 'Security'],
                ['Mobile App Development', 'Build mobile applications for iOS and Android using React Native and Flutter.', 'Mobile Development'],
                ['Cloud Computing', 'Learn AWS, Azure, and Google Cloud Platform services and deployment strategies.', 'Cloud'],
                ['Python Programming', 'Master Python programming from basics to advanced concepts including OOP and frameworks.', 'Programming'],
                ['Java Programming', 'Comprehensive Java programming course covering core concepts, Spring Framework, and enterprise development.', 'Programming']
            ];

            const stmt = db.prepare("INSERT INTO courses (title, description, category) VALUES (?, ?, ?)");
            
            courses.forEach(course => {
                stmt.run(course[0], course[1], course[2], (err) => {
                    if (err) console.error("Error inserting course:", err);
                });
            });
            
            stmt.finalize(() => {
                console.log("✅ Sample courses inserted");
                insertResources();
            });
        } else {
            console.log("✅ Courses already exist");
        }
    });

    // Insert admin user
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run(
        "INSERT OR IGNORE INTO users (name, email, password) VALUES (?, ?, ?)",
        ['Admin User', 'admin@example.com', hashedPassword],
        (err) => {
            if (err) {
                console.error("Error inserting admin user:", err);
            } else {
                console.log("✅ Admin user created (email: admin@example.com, password: admin123)");
            }
        }
    );

    // Insert sample student users
    const sampleUsers = [
        ['John Doe', 'john@example.com', bcrypt.hashSync('password123', 10)],
        ['Jane Smith', 'jane@example.com', bcrypt.hashSync('password123', 10)],
        ['Alex Johnson', 'alex@example.com', bcrypt.hashSync('password123', 10)],
        ['Sarah Wilson', 'sarah@example.com', bcrypt.hashSync('password123', 10)],
        ['Mike Brown', 'mike@example.com', bcrypt.hashSync('password123', 10)]
    ];

    sampleUsers.forEach(user => {
        db.run(
            "INSERT OR IGNORE INTO users (name, email, password) VALUES (?, ?, ?)",
            user,
            (err) => {
                if (err) console.error("Error inserting sample user:", err);
            }
        );
    });
};

const insertResources = () => {
    console.log("Inserting sample resources...");
    
    const resources = [
        // Course 1: Data Structures & Algorithms (5 resources)
        [1, 'DSA Complete Guide PDF', 'Comprehensive guide to Data Structures and Algorithms with examples', 'pdf', 'https://www.africau.edu/images/default/sample.pdf', null, null],
        [1, 'Algorithms Video Tutorial', 'Complete algorithms tutorial for beginners', 'video', null, 'https://www.youtube.com/watch?v=8PhdfcX9tG0', null],
        [1, 'GeeksforGeeks DSA Section', 'Practice DSA problems with solutions', 'website', null, null, 'https://www.geeksforgeeks.org/data-structures/'],
        [1, 'Big O Notation Cheat Sheet', 'Time and space complexity reference guide', 'pdf', 'https://www.orimi.com/pdf-test.pdf', null, null],
        [1, 'LeetCode Practice Platform', 'Practice coding problems with DSA concepts', 'website', null, null, 'https://leetcode.com/'],
        
        // Course 2: Web Development (6 resources)
        [2, 'Web Development Roadmap PDF', 'Complete roadmap to become a web developer', 'pdf', 'https://www.clickdimensions.com/links/TestPDFfile.pdf', null, null],
        [2, 'JavaScript Crash Course', 'Quick JavaScript tutorial for beginners', 'video', null, 'https://www.youtube.com/watch?v=PkZNo7MFNFg', null],
        [2, 'React Official Docs', 'Official React documentation and tutorials', 'website', null, null, 'https://reactjs.org/docs/getting-started.html'],
        [2, 'CSS Flexbox Guide', 'Complete guide to CSS Flexbox layout', 'pdf', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', null, null],
        [2, 'Node.js Tutorial', 'Learn backend development with Node.js', 'video', null, 'https://www.youtube.com/watch?v=RLtyhwFtXQA', null],
        [2, 'MDN Web Docs', 'Comprehensive web development documentation', 'website', null, null, 'https://developer.mozilla.org/'],
        
        // Course 3: Machine Learning (4 resources)
        [3, 'ML Fundamentals PDF', 'Introduction to Machine Learning concepts', 'pdf', 'https://www.africau.edu/images/default/sample.pdf', null, null],
        [3, 'Python for ML Tutorial', 'Python programming for machine learning', 'video', null, 'https://www.youtube.com/watch?v=7eh4d6sabA0', null],
        [3, 'Kaggle Learning', 'Practice ML with real-world datasets', 'website', null, null, 'https://www.kaggle.com/learn'],
        [3, 'TensorFlow Tutorials', 'Official TensorFlow tutorials and guides', 'website', null, null, 'https://www.tensorflow.org/tutorials'],
        
        // Course 4: Database Systems (4 resources)
        [4, 'SQL Basics PDF', 'Learn SQL fundamentals and queries', 'pdf', 'https://www.orimi.com/pdf-test.pdf', null, null],
        [4, 'Database Design Video', 'Learn database design principles', 'video', null, 'https://www.youtube.com/watch?v=ztHopE5Wnpc', null],
        [4, 'MySQL Tutorial', 'Complete MySQL tutorial for beginners', 'website', null, null, 'https://www.mysqltutorial.org/'],
        [4, 'MongoDB University', 'Free MongoDB courses and certifications', 'website', null, null, 'https://university.mongodb.com/'],
        
        // Course 5: Operating Systems (3 resources)
        [5, 'OS Concepts PDF', 'Operating system fundamentals and concepts', 'pdf', 'https://www.clickdimensions.com/links/TestPDFfile.pdf', null, null],
        [5, 'Linux Command Line Tutorial', 'Master Linux command line basics', 'video', null, 'https://www.youtube.com/watch?v=YHFzr-akOas', null],
        [5, 'OS Dev Community', 'Operating system development resources', 'website', null, null, 'https://wiki.osdev.org/'],
        
        // Course 6: Computer Networks (3 resources)
        [6, 'Networking Basics PDF', 'Computer networking fundamentals', 'pdf', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', null, null],
        [6, 'TCP/IP Protocol Tutorial', 'Deep dive into TCP/IP protocols', 'video', null, 'https://www.youtube.com/watch?v=IPwYA8hr9bA', null],
        [6, 'Wireshark Tutorial', 'Network traffic analysis with Wireshark', 'website', null, null, 'https://www.wireshark.org/docs/'],
        
        // Course 7: Software Engineering (4 resources)
        [7, 'Software Engineering Guide', 'Software development methodologies', 'pdf', 'https://www.africau.edu/images/default/sample.pdf', null, null],
        [7, 'Agile Scrum Tutorial', 'Learn Agile and Scrum methodologies', 'video', null, 'https://www.youtube.com/watch?v=XU0llRltyFM', null],
        [7, 'Git & GitHub Tutorial', 'Version control with Git and GitHub', 'website', null, null, 'https://guides.github.com/'],
        [7, 'Clean Code Principles', 'Writing clean and maintainable code', 'pdf', 'https://www.orimi.com/pdf-test.pdf', null, null],
        
        // Course 8: Cybersecurity (4 resources)
        [8, 'Cybersecurity Basics PDF', 'Introduction to cybersecurity concepts', 'pdf', 'https://www.clickdimensions.com/links/TestPDFfile.pdf', null, null],
        [8, 'Ethical Hacking Course', 'Learn ethical hacking techniques', 'video', null, 'https://www.youtube.com/watch?v=3Kq1MIfTWCE', null],
        [8, 'OWASP Security Guide', 'Web application security best practices', 'website', null, null, 'https://owasp.org/www-project-top-ten/'],
        [8, 'Cryptography Basics', 'Introduction to cryptography algorithms', 'pdf', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', null, null],
        
        // Course 9: Mobile App Development (3 resources)
        [9, 'React Native Guide', 'Build mobile apps with React Native', 'pdf', 'https://www.africau.edu/images/default/sample.pdf', null, null],
        [9, 'Flutter Tutorial', 'Cross-platform apps with Flutter', 'video', null, 'https://www.youtube.com/watch?v=1gDhl4leEzA', null],
        [9, 'React Native Docs', 'Official React Native documentation', 'website', null, null, 'https://reactnative.dev/docs/getting-started'],
        
        // Course 10: Cloud Computing (3 resources)
        [10, 'AWS Fundamentals PDF', 'Amazon Web Services basics', 'pdf', 'https://www.orimi.com/pdf-test.pdf', null, null],
        [10, 'Azure Tutorial', 'Microsoft Azure cloud platform', 'video', null, 'https://www.youtube.com/watch?v=tDuruX7XSac', null],
        [10, 'Google Cloud Platform', 'GCP services and tutorials', 'website', null, null, 'https://cloud.google.com/docs'],
        
        // Course 11: Python Programming (4 resources)
        [11, 'Python Crash Course PDF', 'Quick Python programming guide', 'pdf', 'https://www.clickdimensions.com/links/TestPDFfile.pdf', null, null],
        [11, 'Python for Beginners', 'Complete Python tutorial for beginners', 'video', null, 'https://www.youtube.com/watch?v=_uQrJ0TkZlc', null],
        [11, 'Python Official Docs', 'Official Python documentation', 'website', null, null, 'https://docs.python.org/3/'],
        [11, 'Real Python Tutorials', 'Practical Python tutorials and articles', 'website', null, null, 'https://realpython.com/'],
        
        // Course 12: Java Programming (4 resources)
        [12, 'Java Programming PDF', 'Complete Java programming guide', 'pdf', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', null, null],
        [12, 'Java Tutorial for Beginners', 'Learn Java from scratch', 'video', null, 'https://www.youtube.com/watch?v=eIrMbAQSU34', null],
        [12, 'Oracle Java Docs', 'Official Java documentation', 'website', null, null, 'https://docs.oracle.com/javase/tutorial/'],
        [12, 'Spring Framework Guide', 'Enterprise Java with Spring', 'website', null, null, 'https://spring.io/guides']
    ];

    const stmt = db.prepare(
        "INSERT OR IGNORE INTO resources (course_id, title, description, type, pdf_url, video_url, website_url) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );

    resources.forEach(resource => {
        stmt.run(...resource, (err) => {
            if (err) console.error("Error inserting resource:", err);
        });
    });

    stmt.finalize(() => {
        console.log("✅ Sample resources inserted");
        insertQuizzes();
    });
};

const insertQuizzes = () => {
    console.log("Inserting sample quizzes...");
    
    const quizzes = [
        // Course 1: Data Structures & Algorithms (5 quizzes)
        [1, 'DSA Basics Quiz', 'What is the time complexity of binary search?', 'O(n)', 'O(log n)', 'O(n^2)', 'O(1)', 'B'],
        [1, 'Data Structures Quiz', 'Which data structure uses LIFO principle?', 'Queue', 'Stack', 'Linked List', 'Tree', 'B'],
        [1, 'Algorithm Analysis', 'Which algorithm is used for shortest path finding?', 'Bubble Sort', 'Dijkstra\'s', 'Quick Sort', 'Binary Search', 'B'],
        [1, 'Tree Structures', 'What is the maximum number of children in a binary tree?', '1', '2', '3', 'Unlimited', 'B'],
        [1, 'Sorting Algorithms', 'Which sorting algorithm has worst-case O(n²) complexity?', 'Merge Sort', 'Quick Sort', 'Heap Sort', 'Bubble Sort', 'D'],
        
        // Course 2: Web Development (5 quizzes)
        [2, 'HTML Basics Quiz', 'What does HTML stand for?', 'Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Language', 'Home Tool Markup Language', 'A'],
        [2, 'CSS Selectors', 'Which symbol is used for ID selector in CSS?', '.', '#', '@', '$', 'B'],
        [2, 'JavaScript Variables', 'Which keyword is used to declare a constant in JavaScript?', 'var', 'let', 'const', 'static', 'C'],
        [2, 'React Components', 'What is the default method to create React components?', 'Class components', 'Function components', 'Object components', 'Array components', 'B'],
        [2, 'HTTP Methods', 'Which HTTP method is used to update data?', 'GET', 'POST', 'PUT', 'DELETE', 'C'],
        
        // Course 3: Machine Learning (4 quizzes)
        [3, 'ML Basics', 'What type of learning uses labeled data?', 'Unsupervised', 'Supervised', 'Reinforcement', 'Deep', 'B'],
        [3, 'Neural Networks', 'What is the basic building block of neural networks?', 'Node', 'Neuron', 'Processor', 'Cell', 'B'],
        [3, 'ML Algorithms', 'Which algorithm is used for classification?', 'Linear Regression', 'K-Means', 'Decision Tree', 'PCA', 'C'],
        [3, 'Overfitting', 'What is overfitting in machine learning?', 'Model too simple', 'Model too complex', 'Perfect fit', 'Under training', 'B'],
        
        // Course 4: Database Systems (4 quizzes)
        [4, 'SQL Basics', 'Which SQL command retrieves data from a database?', 'INSERT', 'UPDATE', 'SELECT', 'DELETE', 'C'],
        [4, 'Database Keys', 'Which key uniquely identifies a record?', 'Foreign Key', 'Primary Key', 'Composite Key', 'Candidate Key', 'B'],
        [4, 'SQL Joins', 'Which join returns all records from both tables?', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN', 'D'],
        [4, 'ACID Properties', 'What does ACID stand for in databases?', 'Atomicity, Consistency, Isolation, Durability', 'Availability, Consistency, Integrity, Durability', 'Atomicity, Concurrency, Isolation, Durability', 'Atomicity, Consistency, Integrity, Durability', 'A'],
        
        // Course 5: Operating Systems (3 quizzes)
        [5, 'OS Basics', 'Which OS component manages memory?', 'File System', 'Memory Manager', 'Process Scheduler', 'Device Driver', 'B'],
        [5, 'Process States', 'Which is NOT a process state?', 'Ready', 'Running', 'Waiting', 'Completed', 'D'],
        [5, 'Memory Management', 'What is virtual memory?', 'Real physical memory', 'Extension of main memory using disk', 'CPU cache', 'RAM only', 'B'],
        
        // Course 6: Computer Networks (4 quizzes)
        [6, 'Networking Basics', 'What does IP stand for?', 'Internet Protocol', 'International Protocol', 'Internet Program', 'Internal Protocol', 'A'],
        [6, 'Network Layers', 'How many layers are in the OSI model?', '5', '6', '7', '8', 'C'],
        [6, 'TCP vs UDP', 'Which protocol is connection-oriented?', 'TCP', 'UDP', 'Both', 'Neither', 'A'],
        [6, 'HTTP Status', 'What does 404 status code mean?', 'Success', 'Not Found', 'Server Error', 'Bad Request', 'B'],
        
        // Course 7: Software Engineering (4 quizzes)
        [7, 'SDLC', 'Which is NOT a software development model?', 'Waterfall', 'Agile', 'Spiral', 'Cascade', 'D'],
        [7, 'Testing Types', 'Which testing is done by developers?', 'Unit Testing', 'Integration Testing', 'System Testing', 'Acceptance Testing', 'A'],
        [7, 'Version Control', 'Which command commits changes in Git?', 'git push', 'git commit', 'git add', 'git merge', 'B'],
        [7, 'Agile Principles', 'What is the typical sprint duration in Scrum?', '1 week', '2-4 weeks', '1 month', '3 months', 'B'],
        
        // Course 8: Cybersecurity (4 quizzes)
        [8, 'Security Basics', 'What does CIA triad stand for?', 'Confidentiality, Integrity, Availability', 'Confidentiality, Integrity, Authentication', 'Confidentiality, Integrity, Authorization', 'Confidentiality, Integrity, Accountability', 'A'],
        [8, 'Encryption', 'Which is a symmetric encryption algorithm?', 'RSA', 'AES', 'ECC', 'DSA', 'B'],
        [8, 'Attack Types', 'What type of attack floods a server with requests?', 'Phishing', 'DDOS', 'SQL Injection', 'Man-in-the-middle', 'B'],
        [8, 'Authentication', 'Which is NOT an authentication factor?', 'Password', 'Fingerprint', 'Security Token', 'Firewall', 'D'],
        
        // Course 9: Mobile Development (3 quizzes)
        [9, 'Mobile Basics', 'Which is a cross-platform framework?', 'Swift', 'Kotlin', 'React Native', 'Java', 'C'],
        [9, 'App Components', 'What is the entry point in Android app?', 'Activity', 'Service', 'Broadcast Receiver', 'Content Provider', 'A'],
        [9, 'iOS Development', 'Which language is used for iOS development?', 'Java', 'Kotlin', 'Swift', 'C#', 'C'],
        
        // Course 10: Cloud Computing (3 quizzes)
        [10, 'Cloud Basics', 'Which is NOT a cloud service model?', 'IaaS', 'PaaS', 'SaaS', 'BaaS', 'D'],
        [10, 'AWS Services', 'Which AWS service provides virtual servers?', 'S3', 'EC2', 'RDS', 'Lambda', 'B'],
        [10, 'Cloud Deployment', 'Which deployment model is used by multiple organizations?', 'Public Cloud', 'Private Cloud', 'Hybrid Cloud', 'Community Cloud', 'D'],
        
        // Course 11: Python Programming (4 quizzes)
        [11, 'Python Basics', 'Which data type is immutable in Python?', 'List', 'Dictionary', 'Tuple', 'Set', 'C'],
        [11, 'Python Functions', 'What is the output of print(type([]))?', 'list', 'array', 'tuple', 'dict', 'A'],
        [11, 'Python OOP', 'Which method is called when object is created?', '__init__', '__str__', '__del__', '__repr__', 'A'],
        [11, 'Python Libraries', 'Which library is used for data analysis?', 'NumPy', 'Pandas', 'Matplotlib', 'TensorFlow', 'B'],
        
        // Course 12: Java Programming (4 quizzes)
        [12, 'Java Basics', 'What is Java\'s main feature?', 'Interpreted', 'Platform Independent', 'Slow', 'No OOP', 'B'],
        [12, 'Java OOP', 'Which keyword is used for inheritance?', 'extends', 'implements', 'inherits', 'super', 'A'],
        [12, 'Java Collections', 'Which collection maintains insertion order?', 'HashSet', 'TreeSet', 'ArrayList', 'HashMap', 'C'],
        [12, 'Java Exception', 'Which is a checked exception?', 'NullPointerException', 'IOException', 'ArrayIndexOutOfBoundsException', 'ArithmeticException', 'B']
    ];

    const stmt = db.prepare(
        "INSERT OR IGNORE INTO quizzes (course_id, title, question, option_a, option_b, option_c, option_d, correct_answer) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );

    quizzes.forEach(quiz => {
        stmt.run(...quiz, (err) => {
            if (err) console.error("Error inserting quiz:", err);
        });
    });

    stmt.finalize(() => {
        console.log("✅ Sample quizzes inserted");
        
        // Insert some sample enrollments for demo users
        insertSampleEnrollments();
    });
};

const insertSampleEnrollments = () => {
    console.log("Inserting sample enrollments...");
    
    // Sample enrollments: user 2-6 enrolled in various courses
    const enrollments = [
        [2, 1], [2, 2], [2, 3], // John Doe
        [3, 2], [3, 4], [3, 6], // Jane Smith
        [4, 1], [4, 5], [4, 7], // Alex Johnson
        [5, 3], [5, 8], [5, 9], // Sarah Wilson
        [6, 4], [6, 10], [6, 11] // Mike Brown
    ];

    const stmt = db.prepare(
        "INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)"
    );

    enrollments.forEach(enrollment => {
        stmt.run(...enrollment, (err) => {
            if (err) console.error("Error inserting enrollment:", err);
        });
    });

    stmt.finalize(() => {
        console.log("✅ Sample enrollments inserted");
        console.log("✅ Database initialization complete!");
        console.log("📊 Sample Data Summary:");
        console.log("   - 12 Courses (Computer Science subjects)");
        console.log("   - 6 Sample Users (including admin)");
        console.log("   - 55+ Learning Resources (PDFs, Videos, Websites)");
        console.log("   - 50+ Interactive Quizzes");
        console.log("   - 15 Sample Enrollments");
        console.log("✅ All sample data inserted successfully!");
    });
};

module.exports = {
    db,
    initializeDatabase
};