const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const { protect } = require('../middleware/auth');

// @desc    Get progress for a course
// @route   GET /api/progress/:courseId
// @access  Private
router.get('/:courseId', protect, async (req, res, next) => {
    try {
        let progress = await Progress.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        if (!progress) {
            return res.status(404).json({
                success: false,
                message: 'Progress not found. Are you enrolled in this course?'
            });
        }

        res.json({
            success: true,
            data: progress
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Mark lesson as complete
// @route   POST /api/progress/:courseId/complete
// @access  Private
router.post('/:courseId/complete', protect, async (req, res, next) => {
    try {
        const { moduleIndex, lessonIndex } = req.body;

        let progress = await Progress.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        if (!progress) {
            return res.status(404).json({
                success: false,
                message: 'Progress not found'
            });
        }

        // Check if not already completed
        const alreadyCompleted = progress.completedLessons.some(
            l => l.moduleIndex === moduleIndex && l.lessonIndex === lessonIndex
        );

        if (!alreadyCompleted) {
            progress.completedLessons.push({
                moduleIndex,
                lessonIndex,
                completedAt: new Date()
            });

            // Calculate new progress percentage
            await progress.calculateProgress();
            await progress.save();
        }

        // Emit real-time update
        const io = req.app.get('io');
        io.to(`course-${req.params.courseId}`).emit('progress-updated', {
            userId: req.user.id,
            courseId: req.params.courseId,
            progress: progress.overallProgress
        });

        res.json({
            success: true,
            data: progress
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Update last accessed lesson
// @route   PUT /api/progress/:courseId/last-accessed
// @access  Private
router.put('/:courseId/last-accessed', protect, async (req, res, next) => {
    try {
        const { moduleIndex, lessonIndex } = req.body;

        const progress = await Progress.findOneAndUpdate(
            { user: req.user.id, course: req.params.courseId },
            {
                lastAccessedModule: moduleIndex,
                lastAccessedLesson: lessonIndex,
                lastAccessed: new Date()
            },
            { new: true }
        );

        if (!progress) {
            return res.status(404).json({
                success: false,
                message: 'Progress not found'
            });
        }

        res.json({
            success: true,
            data: progress
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Add time spent
// @route   POST /api/progress/:courseId/time
// @access  Private
router.post('/:courseId/time', protect, async (req, res, next) => {
    try {
        const { seconds } = req.body;

        const progress = await Progress.findOneAndUpdate(
            { user: req.user.id, course: req.params.courseId },
            { $inc: { totalTimeSpent: seconds } },
            { new: true }
        );

        if (!progress) {
            return res.status(404).json({
                success: false,
                message: 'Progress not found'
            });
        }

        res.json({
            success: true,
            data: { totalTimeSpent: progress.totalTimeSpent }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get all user progress
// @route   GET /api/progress
// @access  Private
router.get('/', protect, async (req, res, next) => {
    try {
        const allProgress = await Progress.find({ user: req.user.id })
            .populate('course', 'title thumbnail slug totalLessons');

        res.json({
            success: true,
            data: allProgress
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
