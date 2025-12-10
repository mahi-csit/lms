const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const { protect } = require('../middleware/auth');
const { sendEmail, emailTemplates } = require('../utils/email');

// @desc    Enroll in a course (free)
// @route   POST /api/enrollments/:courseId
// @access  Private
router.post('/:courseId', protect, async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: 'Already enrolled in this course'
            });
        }

        // Only allow free enrollment for free courses
        if (!course.isFree) {
            return res.status(400).json({
                success: false,
                message: 'This is a paid course. Please use the payment endpoint.'
            });
        }

        // Create enrollment
        const enrollment = await Enrollment.create({
            user: req.user.id,
            course: req.params.courseId,
            paymentStatus: 'free',
            paymentMethod: 'free',
            amount: 0
        });

        // Add user to course enrollments
        course.enrollments.push(req.user.id);
        course.enrollmentCount += 1;
        await course.save();

        // Add course to user's enrolled courses
        await User.findByIdAndUpdate(req.user.id, {
            $push: { enrolledCourses: course._id }
        });

        // Create progress record
        await Progress.create({
            user: req.user.id,
            course: course._id
        });

        // Send enrollment email
        try {
            const template = emailTemplates.enrollmentConfirmation(req.user.name, course.title);
            await sendEmail({
                email: req.user.email,
                subject: template.subject,
                html: template.html
            });
        } catch (emailError) {
            console.error('Enrollment email failed:', emailError);
        }

        res.status(201).json({
            success: true,
            data: enrollment
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get user's enrollments
// @route   GET /api/enrollments
// @access  Private
router.get('/', protect, async (req, res, next) => {
    try {
        const enrollments = await Enrollment.find({ user: req.user.id })
            .populate({
                path: 'course',
                select: 'title thumbnail slug instructor averageRating totalLessons',
                populate: { path: 'instructor', select: 'name' }
            })
            .sort({ enrolledAt: -1 });

        // Get progress for each enrollment
        const progress = await Progress.find({
            user: req.user.id,
            course: { $in: enrollments.map(e => e.course._id) }
        });

        const enrichedEnrollments = enrollments.map(e => {
            const courseProgress = progress.find(
                p => p.course.toString() === e.course._id.toString()
            );
            return {
                ...e.toObject(),
                progress: courseProgress ? courseProgress.overallProgress : 0,
                isCompleted: courseProgress ? courseProgress.isCompleted : false
            };
        });

        res.json({
            success: true,
            data: enrichedEnrollments
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Check enrollment status
// @route   GET /api/enrollments/:courseId/status
// @access  Private
router.get('/:courseId/status', protect, async (req, res, next) => {
    try {
        const enrollment = await Enrollment.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        res.json({
            success: true,
            data: {
                isEnrolled: !!enrollment,
                enrollment
            }
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
