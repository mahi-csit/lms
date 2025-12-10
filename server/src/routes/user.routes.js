const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const { protect } = require('../middleware/auth');
const { validate, updateProfileSchema } = require('../middleware/validate');
const { uploadProfile } = require('../config/cloudinary');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', protect, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password')
            .populate('enrolledCourses', 'title thumbnail slug averageRating')
            .populate('createdCourses', 'title thumbnail slug enrollmentCount averageRating');

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', protect, validate(updateProfileSchema), async (req, res, next) => {
    try {
        const { name, bio } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, bio },
            { new: true, runValidators: true }
        ).select('-password');

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Upload avatar
// @route   POST /api/users/avatar
// @access  Private
router.post('/avatar', protect, uploadProfile.single('avatar'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload an image'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { avatar: req.file.path },
            { new: true }
        ).select('-password');

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get user dashboard stats
// @route   GET /api/users/dashboard
// @access  Private
router.get('/dashboard', protect, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        let stats = {};

        if (user.role === 'student') {
            // Get enrolled courses with progress
            const progress = await Progress.find({ user: req.user.id })
                .populate('course', 'title thumbnail slug totalLessons');

            const enrolledCount = user.enrolledCourses.length;
            const completedCourses = progress.filter(p => p.isCompleted).length;
            const inProgressCourses = enrolledCount - completedCourses;
            const certificatesEarned = progress.filter(p => p.certificateIssued).length;

            // Recent activity
            const recentProgress = await Progress.find({ user: req.user.id })
                .sort({ lastAccessed: -1 })
                .limit(5)
                .populate('course', 'title thumbnail slug');

            stats = {
                enrolledCourses: enrolledCount,
                completedCourses,
                inProgressCourses,
                certificatesEarned,
                achievements: user.achievements.length,
                recentActivity: recentProgress
            };
        } else if (user.role === 'instructor') {
            // Get instructor stats
            const courses = await Course.find({ instructor: req.user.id });
            const totalStudents = courses.reduce((acc, c) => acc + c.enrollmentCount, 0);
            const totalCourses = courses.length;
            const publishedCourses = courses.filter(c => c.isPublished).length;
            const totalRatings = courses.reduce((acc, c) => acc + c.ratings.length, 0);
            const avgRating = courses.length > 0
                ? courses.reduce((acc, c) => acc + c.averageRating, 0) / courses.length
                : 0;

            // Recent enrollments
            const Enrollment = require('../models/Enrollment');
            const recentEnrollments = await Enrollment.find({
                course: { $in: courses.map(c => c._id) }
            })
                .sort({ enrolledAt: -1 })
                .limit(10)
                .populate('user', 'name email avatar')
                .populate('course', 'title');

            stats = {
                totalStudents,
                totalCourses,
                publishedCourses,
                totalRatings,
                averageRating: Math.round(avgRating * 10) / 10,
                recentEnrollments
            };
        }

        res.json({
            success: true,
            data: { user, stats }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get user notifications
// @route   GET /api/users/notifications
// @access  Private
router.get('/notifications', protect, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('notifications');
        const notifications = user.notifications.sort((a, b) => b.createdAt - a.createdAt);

        res.json({
            success: true,
            data: notifications
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Mark notification as read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
router.put('/notifications/:id/read', protect, async (req, res, next) => {
    try {
        await User.updateOne(
            { _id: req.user.id, 'notifications._id': req.params.id },
            { $set: { 'notifications.$.read': true } }
        );

        res.json({
            success: true,
            message: 'Notification marked as read'
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Mark all notifications as read
// @route   PUT /api/users/notifications/read-all
// @access  Private
router.put('/notifications/read-all', protect, async (req, res, next) => {
    try {
        await User.updateOne(
            { _id: req.user.id },
            { $set: { 'notifications.$[].read': true } }
        );

        res.json({
            success: true,
            message: 'All notifications marked as read'
        });
    } catch (error) {
        next(error);
    }
});

// @desc   Get public instructor profile
// @route  GET /api/users/instructors/:id
// @access Public
router.get('/instructors/:id', async (req, res, next) => {
    try {
        const instructor = await User.findOne({
            _id: req.params.id,
            role: 'instructor'
        }).select('name avatar bio createdAt');

        if (!instructor) {
            return res.status(404).json({
                success: false,
                message: 'Instructor not found'
            });
        }

        const courses = await Course.find({
            instructor: req.params.id,
            isPublished: true,
            isApproved: true
        }).select('title thumbnail slug averageRating enrollmentCount level');

        const totalStudents = courses.reduce((acc, c) => acc + c.enrollmentCount, 0);

        res.json({
            success: true,
            data: {
                instructor,
                courses,
                totalStudents,
                totalCourses: courses.length
            }
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
