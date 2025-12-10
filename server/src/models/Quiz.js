const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: [true, 'Question text is required']
    },
    questionType: {
        type: String,
        enum: ['multiple-choice', 'true-false', 'short-answer'],
        required: true
    },
    options: [{
        text: String,
        isCorrect: Boolean
    }],
    correctAnswer: {
        type: String // For short-answer or true-false
    },
    points: {
        type: Number,
        default: 1
    },
    explanation: {
        type: String,
        default: ''
    },
    order: {
        type: Number,
        required: true
    }
});

const submissionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    answers: [{
        questionId: mongoose.Schema.Types.ObjectId,
        selectedOption: String,
        textAnswer: String,
        isCorrect: Boolean,
        pointsEarned: Number
    }],
    score: {
        type: Number,
        required: true
    },
    percentage: {
        type: Number,
        required: true
    },
    passed: {
        type: Boolean,
        required: true
    },
    timeTaken: {
        type: Number // in seconds
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    needsManualReview: {
        type: Boolean,
        default: false
    },
    reviewed: {
        type: Boolean,
        default: false
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    reviewedAt: Date
});

const quizSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Quiz title is required'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    moduleIndex: {
        type: Number // which module this quiz belongs to, -1 for final quiz
    },
    lessonIndex: {
        type: Number // which lesson if quiz type lesson
    },
    questions: [questionSchema],
    timeLimit: {
        type: Number, // in minutes, 0 for no limit
        default: 0
    },
    passingScore: {
        type: Number, // percentage
        default: 70
    },
    maxAttempts: {
        type: Number, // 0 for unlimited
        default: 3
    },
    shuffleQuestions: {
        type: Boolean,
        default: false
    },
    showCorrectAnswers: {
        type: Boolean,
        default: true
    },
    isFinalQuiz: {
        type: Boolean,
        default: false
    },
    submissions: [submissionSchema],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Calculate total points
quizSchema.virtual('totalPoints').get(function () {
    return this.questions.reduce((sum, q) => sum + q.points, 0);
});

// Get leaderboard
quizSchema.methods.getLeaderboard = function (limit = 10) {
    const bestSubmissions = {};

    this.submissions.forEach(sub => {
        const odoo = sub.user.toString();
        if (!bestSubmissions[userId] || sub.percentage > bestSubmissions[userId].percentage) {
            bestSubmissions[userId] = sub;
        }
    });

    return Object.values(bestSubmissions)
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, limit);
};

module.exports = mongoose.model('Quiz', quizSchema);
