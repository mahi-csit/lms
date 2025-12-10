const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { generateCertificate } = require('../utils/certificateGenerator');
const { sendEmail, emailTemplates } = require('../utils/email');

// @desc    Generate certificate for completed course
// @route   POST /api/certificates/generate/:courseId
// @access  Private
router.post('/generate/:courseId', protect, async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.courseId)
            .populate('instructor', 'name');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check progress
        const progress = await Progress.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        if (!progress || progress.overallProgress < 100) {
            return res.status(400).json({
                success: false,
                message: 'Course not completed. Complete all lessons first.'
            });
        }

        // Check final quiz if exists
        const finalQuiz = await Quiz.findOne({
            course: req.params.courseId,
            isFinalQuiz: true
        });

        if (finalQuiz) {
            const passedQuiz = finalQuiz.submissions.some(
                s => s.user.toString() === req.user.id && s.passed
            );

            if (!passedQuiz) {
                return res.status(400).json({
                    success: false,
                    message: 'You must pass the final quiz to receive a certificate.'
                });
            }
        }

        // Check if certificate already exists
        let certificate = await Certificate.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        if (certificate) {
            return res.json({
                success: true,
                data: certificate,
                message: 'Certificate already generated'
            });
        }

        // Generate certificate PDF
        const user = await User.findById(req.user.id);
        const pdfUrl = await generateCertificate(
            { name: user.name },
            { title: course.title, instructorName: course.instructor.name },
            null // Will be auto-generated
        );

        // Create certificate record
        certificate = await Certificate.create({
            user: req.user.id,
            course: req.params.courseId,
            completionDate: progress.completedAt || new Date(),
            finalQuizScore: finalQuiz
                ? finalQuiz.submissions.find(s => s.user.toString() === req.user.id && s.passed)?.percentage
                : null,
            pdfUrl,
            verificationUrl: `${process.env.CLIENT_URL}/verify/${Date.now().toString(36)}`
        });

        // Update progress
        progress.certificateIssued = true;
        progress.certificateId = certificate._id;
        await progress.save();

        // Add achievement badge
        user.achievements.push({
            badge: `🎓 Completed: ${course.title}`,
            earnedAt: new Date(),
            courseId: course._id
        });
        await user.save();

        // Send email notification
        try {
            const template = emailTemplates.certificateReady(
                user.name,
                course.title,
                pdfUrl
            );
            await sendEmail({
                email: user.email,
                subject: template.subject,
                html: template.html
            });
        } catch (emailError) {
            console.error('Certificate email failed:', emailError);
        }

        res.status(201).json({
            success: true,
            data: certificate
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get user's certificates
// @route   GET /api/certificates
// @access  Private
router.get('/', protect, async (req, res, next) => {
    try {
        const certificates = await Certificate.find({ user: req.user.id })
            .populate('course', 'title thumbnail slug instructor')
            .populate({
                path: 'course',
                populate: { path: 'instructor', select: 'name' }
            })
            .sort({ issueDate: -1 });

        res.json({
            success: true,
            data: certificates
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Verify certificate
// @route   GET /api/certificates/verify/:certificateNumber
// @access  Public
router.get('/verify/:certificateNumber', async (req, res, next) => {
    try {
        const certificate = await Certificate.findOne({
            certificateNumber: req.params.certificateNumber
        })
            .populate('user', 'name')
            .populate({
                path: 'course',
                select: 'title instructor',
                populate: { path: 'instructor', select: 'name' }
            });

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        res.json({
            success: true,
            data: {
                isValid: true,
                certificateNumber: certificate.certificateNumber,
                holderName: certificate.user.name,
                courseName: certificate.course.title,
                instructorName: certificate.course.instructor.name,
                issueDate: certificate.issueDate,
                completionDate: certificate.completionDate
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Download certificate PDF
// @route   GET /api/certificates/:id/download
// @access  Private
router.get('/:id/download', protect, async (req, res, next) => {
    try {
        const certificate = await Certificate.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        res.json({
            success: true,
            data: { downloadUrl: certificate.pdfUrl }
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
