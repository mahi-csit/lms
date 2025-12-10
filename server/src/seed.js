require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('./models/User');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');
const Progress = require('./models/Progress');
const Quiz = require('./models/Quiz');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Course.deleteMany({});
        await Enrollment.deleteMany({});
        await Progress.deleteMany({});
        await Quiz.deleteMany({});
        console.log('Cleared existing data');

        // Create users
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@lms.com',
            password: 'admin123',
            role: 'admin'
        });

        const instructor1 = await User.create({
            name: 'John Instructor',
            email: 'instructor@lms.com',
            password: 'instructor123',
            role: 'instructor',
            bio: 'Full-stack developer with 10+ years of experience teaching web development.'
        });

        const instructor2 = await User.create({
            name: 'Sarah Teacher',
            email: 'sarah@lms.com',
            password: 'sarah123',
            role: 'instructor',
            bio: 'UI/UX designer and frontend specialist.'
        });

        const student1 = await User.create({
            name: 'Alice Student',
            email: 'student@lms.com',
            password: 'student123',
            role: 'student'
        });

        const student2 = await User.create({
            name: 'Bob Learner',
            email: 'bob@lms.com',
            password: 'bob123',
            role: 'student'
        });

        console.log('Created users');

        // Create courses
        const course1 = await Course.create({
            title: 'Complete Web Development Bootcamp 2024',
            description: 'Learn HTML, CSS, JavaScript, React, Node.js, and MongoDB from scratch. This comprehensive bootcamp will take you from zero to full-stack developer with hands-on projects and real-world applications.',
            shortDescription: 'Master full-stack web development with modern technologies',
            instructor: instructor1._id,
            category: 'development',
            level: 'beginner',
            price: 0,
            language: 'English',
            thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop',
            whatYouWillLearn: [
                'Build responsive websites with HTML & CSS',
                'Master JavaScript from basics to advanced',
                'Create React applications with hooks',
                'Build REST APIs with Node.js & Express',
                'Work with MongoDB databases'
            ],
            requirements: [
                'No prior coding experience needed',
                'A computer with internet access',
                'Enthusiasm to learn!'
            ],
            tags: ['web development', 'react', 'node.js', 'javascript'],
            modules: [
                {
                    title: 'Introduction to Web Development',
                    description: 'Getting started with the web',
                    order: 0,
                    lessons: [
                        { title: 'Welcome to the Course', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', videoDuration: 180 }, order: 0, isFree: true, duration: 3 },
                        { title: 'How the Web Works', type: 'text', content: { text: '<h2>How the Web Works</h2><p>The web is built on a client-server model...</p>' }, order: 1, duration: 5 },
                        { title: 'Setting Up Your Environment', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 2, duration: 10 }
                    ]
                },
                {
                    title: 'HTML Fundamentals',
                    description: 'Learn the building blocks of the web',
                    order: 1,
                    lessons: [
                        { title: 'HTML Document Structure', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 0, duration: 15 },
                        { title: 'Common HTML Tags', type: 'text', content: { text: '<h2>Common HTML Tags</h2><p>Learn about div, span, p, and more...</p>' }, order: 1, duration: 10 },
                        { title: 'Forms and Inputs', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 2, duration: 20 }
                    ]
                },
                {
                    title: 'CSS Styling',
                    description: 'Make your websites beautiful',
                    order: 2,
                    lessons: [
                        { title: 'CSS Selectors', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 0, duration: 15 },
                        { title: 'Flexbox Layout', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 1, duration: 25 },
                        { title: 'CSS Grid', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 2, duration: 20 }
                    ]
                }
            ],
            isPublished: true,
            isApproved: true,
            ratings: [
                { user: student1._id, rating: 5, review: 'Amazing course! Very comprehensive.' },
                { user: student2._id, rating: 4, review: 'Great content, learned a lot.' }
            ]
        });
        await course1.calculateAverageRating();

        const course2 = await Course.create({
            title: 'UI/UX Design Masterclass',
            description: 'Learn modern UI/UX design principles, Figma, and create stunning user interfaces. From wireframes to high-fidelity prototypes.',
            shortDescription: 'Master UI/UX design with Figma',
            instructor: instructor2._id,
            category: 'design',
            level: 'intermediate',
            price: 49.99,
            originalPrice: 99.99,
            language: 'English',
            thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=450&fit=crop',
            whatYouWillLearn: [
                'Design principles and color theory',
                'Master Figma from basics to advanced',
                'Create responsive designs',
                'Build design systems',
                'User research and testing'
            ],
            requirements: [
                'Basic computer skills',
                'Figma account (free)'
            ],
            tags: ['ui design', 'ux design', 'figma', 'prototyping'],
            modules: [
                {
                    title: 'Design Fundamentals',
                    order: 0,
                    lessons: [
                        { title: 'Introduction to UI/UX', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 0, isFree: true, duration: 10 },
                        { title: 'Color Theory', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 1, duration: 15 },
                        { title: 'Typography Basics', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 2, duration: 12 }
                    ]
                },
                {
                    title: 'Figma Essentials',
                    order: 1,
                    lessons: [
                        { title: 'Figma Interface', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 0, duration: 20 },
                        { title: 'Components & Variants', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 1, duration: 25 }
                    ]
                }
            ],
            isPublished: true,
            isApproved: true
        });

        const course3 = await Course.create({
            title: 'Python for Data Science',
            description: 'Learn Python programming for data analysis, machine learning, and visualization with pandas, numpy, and matplotlib.',
            shortDescription: 'Master Python for data science',
            instructor: instructor1._id,
            category: 'development',
            level: 'beginner',
            price: 29.99,
            language: 'English',
            thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=450&fit=crop',
            whatYouWillLearn: [
                'Python programming fundamentals',
                'Data manipulation with Pandas',
                'Data visualization with Matplotlib',
                'Machine learning basics'
            ],
            tags: ['python', 'data science', 'machine learning'],
            modules: [
                {
                    title: 'Python Basics',
                    order: 0,
                    lessons: [
                        { title: 'Getting Started', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 0, isFree: true, duration: 8 },
                        { title: 'Variables and Data Types', type: 'video', content: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, order: 1, duration: 15 }
                    ]
                }
            ],
            isPublished: true,
            isApproved: true
        });

        console.log('Created courses');

        // Create enrollments
        await Enrollment.create({ user: student1._id, course: course1._id, paymentStatus: 'free' });
        course1.enrollments.push(student1._id);
        course1.enrollmentCount = 1;
        await course1.save();

        student1.enrolledCourses.push(course1._id);
        await student1.save();

        instructor1.createdCourses.push(course1._id, course3._id);
        await instructor1.save();

        instructor2.createdCourses.push(course2._id);
        await instructor2.save();

        // Create progress
        await Progress.create({
            user: student1._id,
            course: course1._id,
            completedLessons: [
                { moduleIndex: 0, lessonIndex: 0 },
                { moduleIndex: 0, lessonIndex: 1 }
            ],
            overallProgress: 22,
            lastAccessedModule: 0,
            lastAccessedLesson: 1
        });

        console.log('Created enrollments and progress');

        // Create quiz
        await Quiz.create({
            title: 'HTML Fundamentals Quiz',
            description: 'Test your HTML knowledge',
            course: course1._id,
            moduleIndex: 1,
            timeLimit: 15,
            passingScore: 70,
            maxAttempts: 3,
            questions: [
                {
                    questionText: 'What does HTML stand for?',
                    questionType: 'multiple-choice',
                    options: [
                        { text: 'Hyper Text Markup Language', isCorrect: true },
                        { text: 'Home Tool Markup Language', isCorrect: false },
                        { text: 'Hyperlinks Text Mark Language', isCorrect: false },
                        { text: 'Hyperlinking Text Marking Language', isCorrect: false }
                    ],
                    points: 1,
                    order: 0
                },
                {
                    questionText: 'HTML is a programming language.',
                    questionType: 'true-false',
                    correctAnswer: 'false',
                    points: 1,
                    explanation: 'HTML is a markup language, not a programming language.',
                    order: 1
                },
                {
                    questionText: 'Which tag is used for the largest heading?',
                    questionType: 'multiple-choice',
                    options: [
                        { text: '<h6>', isCorrect: false },
                        { text: '<h1>', isCorrect: true },
                        { text: '<heading>', isCorrect: false },
                        { text: '<head>', isCorrect: false }
                    ],
                    points: 1,
                    order: 2
                }
            ]
        });

        console.log('Created quiz');

        console.log('\n✅ Seed completed successfully!\n');
        console.log('Test accounts:');
        console.log('  Admin: admin@lms.com / admin123');
        console.log('  Instructor: instructor@lms.com / instructor123');
        console.log('  Student: student@lms.com / student123');
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seedData();
