const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { protect, authorize } = require('../middleware/auth');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
router.get('/stats', protect, authorize('admin'), async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalInstructors = await User.countDocuments({ role: 'instructor' });
        const totalCourses = await Course.countDocuments();
        const publishedCourses = await Course.countDocuments({ isPublished: true });
        const pendingApproval = await Course.countDocuments({ isPublished: true, isApproved: false });
        const totalEnrollments = await Enrollment.countDocuments();

        // Revenue (from paid enrollments)
        const revenueData = await Enrollment.aggregate([
            { $match: { paymentStatus: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalRevenue = revenueData[0]?.total || 0;

        // Recent users
        const recentUsers = await User.find()
            .select('name email role createdAt')
            .sort({ createdAt: -1 })
            .limit(10);

        // Recent courses
        const recentCourses = await Course.find()
            .select('title instructor isPublished isApproved createdAt')
            .populate('instructor', 'name')
            .sort({ createdAt: -1 })
            .limit(10);

        // Monthly stats for chart
        const monthlyEnrollments = await Enrollment.aggregate([
            {
                $group: {
                    _id: {
                        year: { $year: '$enrolledAt' },
                        month: { $month: '$enrolledAt' }
                    },
                    count: { $sum: 1 },
                    revenue: { $sum: '$amount' }
                }
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
            { $limit: 12 }
        ]);

        res.json({
            success: true,
            data: {
                overview: {
                    totalUsers,
                    totalStudents,
                    totalInstructors,
                    totalCourses,
                    publishedCourses,
                    pendingApproval,
                    totalEnrollments,
                    totalRevenue
                },
                recentUsers,
                recentCourses,
                monthlyEnrollments: monthlyEnrollments.reverse()
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
router.get('/users', protect, authorize('admin'), async (req, res, next) => {
    try {
        const { role, search, page = 1, limit = 20 } = req.query;

        const query = {};
        if (role) query.role = role;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            data: users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Update user status
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
router.put('/users/:id', protect, authorize('admin'), async (req, res, next) => {
    try {
        const { isActive, role } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive, role },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get courses for approval
// @route   GET /api/admin/courses/pending
// @access  Private (Admin)
router.get('/courses/pending', protect, authorize('admin'), async (req, res, next) => {
    try {
        const courses = await Course.find({ isPublished: true, isApproved: false })
            .populate('instructor', 'name email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: courses
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Approve/Reject course
// @route   PUT /api/admin/courses/:id/approve
// @access  Private (Admin)
router.put('/courses/:id/approve', protect, authorize('admin'), async (req, res, next) => {
    try {
        const { approved } = req.body;

        const course = await Course.findByIdAndUpdate(
            req.params.id,
            { isApproved: approved },
            { new: true }
        ).populate('instructor', 'name email');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Notify instructor
        const User = require('../models/User');
        await User.findByIdAndUpdate(course.instructor._id, {
            $push: {
                notifications: {
                    type: approved ? 'course-approved' : 'course-rejected',
                    message: approved
                        ? `Your course "${course.title}" has been approved!`
                        : `Your course "${course.title}" was not approved.`,
                    createdAt: new Date()
                }
            }
        });

        res.json({
            success: true,
            data: course
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get all courses (admin)
// @route   GET /api/admin/courses
// @access  Private (Admin)
router.get('/courses', protect, authorize('admin'), async (req, res, next) => {
    try {
        const { search, status, page = 1, limit = 20 } = req.query;

        const query = {};
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }
        if (status === 'published') {
            query.isPublished = true;
        } else if (status === 'draft') {
            query.isPublished = false;
        } else if (status === 'pending') {
            query.isPublished = true;
            query.isApproved = false;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const courses = await Course.find(query)
            .populate('instructor', 'name email')
            .select('-modules')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Course.countDocuments(query);

        res.json({
            success: true,
            data: courses,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Delete course (admin)
// @route   DELETE /api/admin/courses/:id
// @access  Private (Admin)
router.delete('/courses/:id', protect, authorize('admin'), async (req, res, next) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Clean up related data
        await Enrollment.deleteMany({ course: req.params.id });

        res.json({
            success: true,
            message: 'Course deleted'
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
