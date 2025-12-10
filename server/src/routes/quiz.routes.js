const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const { protect, authorize } = require('../middleware/auth');
const { validate, quizSchema, questionSchema } = require('../middleware/validate');

// @desc    Create quiz
// @route   POST /api/quizzes
// @access  Private (Instructor)
router.post('/', protect, authorize('instructor', 'admin'), validate(quizSchema), async (req, res, next) => {
    try {
        // Verify course ownership
        const course = await Course.findById(req.body.courseId);
        if (!course || (course.instructor.toString() !== req.user.id && req.user.role !== 'admin')) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const quiz = await Quiz.create({
            ...req.body,
            course: req.body.courseId
        });

        res.status(201).json({
            success: true,
            data: quiz
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get quiz
// @route   GET /api/quizzes/:id
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check if user is enrolled or is instructor
        const course = await Course.findById(quiz.course);
        const isInstructor = course.instructor.toString() === req.user.id;
        const isEnrolled = course.enrollments.includes(req.user.id);

        if (!isInstructor && !isEnrolled && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this quiz'
            });
        }

        // Get user's attempts
        const userSubmissions = quiz.submissions.filter(
            s => s.user.toString() === req.user.id
        );

        // Hide correct answers if not instructor and quiz settings don't allow
        let quizData = quiz.toObject();
        if (!isInstructor && !quiz.showCorrectAnswers) {
            quizData.questions = quizData.questions.map(q => ({
                ...q,
                options: q.options.map(o => ({ text: o.text, _id: o._id })),
                correctAnswer: undefined,
                explanation: undefined
            }));
        }

        res.json({
            success: true,
            data: {
                ...quizData,
                userAttempts: userSubmissions.length,
                canRetake: quiz.maxAttempts === 0 || userSubmissions.length < quiz.maxAttempts,
                submissions: isInstructor ? quiz.submissions : userSubmissions
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Add question to quiz
// @route   POST /api/quizzes/:id/questions
// @access  Private (Instructor)
router.post('/:id/questions', protect, authorize('instructor', 'admin'), validate(questionSchema), async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        const course = await Course.findById(quiz.course);
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const newQuestion = {
            ...req.body,
            order: quiz.questions.length
        };

        quiz.questions.push(newQuestion);
        await quiz.save();

        res.status(201).json({
            success: true,
            data: quiz.questions[quiz.questions.length - 1]
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Submit quiz answers
// @route   POST /api/quizzes/:id/submit
// @access  Private
router.post('/:id/submit', protect, async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check attempt limit
        const userAttempts = quiz.submissions.filter(
            s => s.user.toString() === req.user.id
        ).length;

        if (quiz.maxAttempts > 0 && userAttempts >= quiz.maxAttempts) {
            return res.status(400).json({
                success: false,
                message: 'Maximum attempts reached'
            });
        }

        const { answers, timeTaken } = req.body;
        let totalScore = 0;
        let totalPoints = 0;
        let needsManualReview = false;

        const gradedAnswers = quiz.questions.map((question) => {
            const userAnswer = answers.find(a => a.questionId === question._id.toString());
            let isCorrect = false;
            let pointsEarned = 0;

            totalPoints += question.points;

            if (!userAnswer) {
                return {
                    questionId: question._id,
                    selectedOption: null,
                    textAnswer: null,
                    isCorrect: false,
                    pointsEarned: 0
                };
            }

            if (question.questionType === 'multiple-choice') {
                const correctOption = question.options.find(o => o.isCorrect);
                isCorrect = correctOption && userAnswer.selectedOption === correctOption.text;
                pointsEarned = isCorrect ? question.points : 0;
            } else if (question.questionType === 'true-false') {
                isCorrect = userAnswer.selectedOption === question.correctAnswer;
                pointsEarned = isCorrect ? question.points : 0;
            } else if (question.questionType === 'short-answer') {
                // Simple exact match for now, can be enhanced
                const userText = (userAnswer.textAnswer || '').toLowerCase().trim();
                const correctText = (question.correctAnswer || '').toLowerCase().trim();

                if (correctText) {
                    isCorrect = userText === correctText;
                    pointsEarned = isCorrect ? question.points : 0;
                } else {
                    // No correct answer set, needs manual review
                    needsManualReview = true;
                    pointsEarned = 0;
                }
            }

            totalScore += pointsEarned;

            return {
                questionId: question._id,
                selectedOption: userAnswer.selectedOption,
                textAnswer: userAnswer.textAnswer,
                isCorrect,
                pointsEarned
            };
        });

        const percentage = totalPoints > 0 ? Math.round((totalScore / totalPoints) * 100) : 0;
        const passed = percentage >= quiz.passingScore;

        const submission = {
            user: req.user.id,
            answers: gradedAnswers,
            score: totalScore,
            percentage,
            passed,
            timeTaken,
            needsManualReview
        };

        quiz.submissions.push(submission);
        await quiz.save();

        // Update progress if this is a course quiz and passed
        if (passed && !needsManualReview) {
            const progress = await Progress.findOne({
                user: req.user.id,
                course: quiz.course
            });

            if (progress) {
                const existingResult = progress.quizResults.find(
                    r => r.quizId.toString() === quiz._id.toString()
                );

                if (!existingResult || existingResult.percentage < percentage) {
                    progress.quizResults = progress.quizResults.filter(
                        r => r.quizId.toString() !== quiz._id.toString()
                    );
                    progress.quizResults.push({
                        quizId: quiz._id,
                        score: totalScore,
                        percentage,
                        passed,
                        attemptNumber: userAttempts + 1
                    });
                    await progress.save();
                }
            }
        }

        res.json({
            success: true,
            data: {
                score: totalScore,
                totalPoints,
                percentage,
                passed,
                answers: quiz.showCorrectAnswers ? gradedAnswers : undefined,
                needsManualReview
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get quiz leaderboard
// @route   GET /api/quizzes/:id/leaderboard
// @access  Private
router.get('/:id/leaderboard', protect, async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id)
            .populate('submissions.user', 'name avatar');

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Get best submission per user
        const bestSubmissions = {};
        quiz.submissions.forEach(sub => {
            const odoo = sub.user._id.toString();
            if (!bestSubmissions[userId] || sub.percentage > bestSubmissions[userId].percentage) {
                bestSubmissions[userId] = {
                    user: sub.user,
                    score: sub.score,
                    percentage: sub.percentage,
                    submittedAt: sub.submittedAt
                };
            }
        });

        const leaderboard = Object.values(bestSubmissions)
            .sort((a, b) => b.percentage - a.percentage)
            .slice(0, 20);

        res.json({
            success: true,
            data: leaderboard
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get course quizzes
// @route   GET /api/quizzes/course/:courseId
// @access  Private
router.get('/course/:courseId', protect, async (req, res, next) => {
    try {
        const quizzes = await Quiz.find({ course: req.params.courseId, isActive: true })
            .select('title description timeLimit passingScore maxAttempts isFinalQuiz');

        res.json({
            success: true,
            data: quizzes
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
