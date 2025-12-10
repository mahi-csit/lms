const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    completedLessons: [{
        moduleIndex: Number,
        lessonIndex: Number,
        completedAt: { type: Date, default: Date.now }
    }],
    quizResults: [{
        quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
        score: Number,
        percentage: Number,
        passed: Boolean,
        attemptNumber: Number,
        completedAt: { type: Date, default: Date.now }
    }],
    lastAccessedModule: {
        type: Number,
        default: 0
    },
    lastAccessedLesson: {
        type: Number,
        default: 0
    },
    overallProgress: {
        type: Number, // percentage 0-100
        default: 0
    },
    isCompleted: {
        type: Boolean,
        default: false
    },
    completedAt: Date,
    certificateIssued: {
        type: Boolean,
        default: false
    },
    certificateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Certificate'
    },
    totalTimeSpent: {
        type: Number, // in seconds
        default: 0
    },
    lastAccessed: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Compound index for unique user-course progress
progressSchema.index({ user: 1, course: 1 }, { unique: true });

// Calculate overall progress
progressSchema.methods.calculateProgress = async function () {
    const Course = require('./Course');
    const course = await Course.findById(this.course);

    if (!course) return 0;

    let totalLessons = 0;
    course.modules.forEach(m => {
        totalLessons += m.lessons.length;
    });

    if (totalLessons === 0) return 0;

    this.overallProgress = Math.round((this.completedLessons.length / totalLessons) * 100);

    if (this.overallProgress >= 100) {
        this.isCompleted = true;
        this.completedAt = new Date();
    }

    return this.overallProgress;
};

// Check if lesson is completed
progressSchema.methods.isLessonCompleted = function (moduleIndex, lessonIndex) {
    return this.completedLessons.some(
        l => l.moduleIndex === moduleIndex && l.lessonIndex === lessonIndex
    );
};

// Mark lesson as complete
progressSchema.methods.completeLesson = async function (moduleIndex, lessonIndex) {
    if (!this.isLessonCompleted(moduleIndex, lessonIndex)) {
        this.completedLessons.push({
            moduleIndex,
            lessonIndex,
            completedAt: new Date()
        });
        await this.calculateProgress();
        await this.save();
    }
    return this;
};

module.exports = mongoose.model('Progress', progressSchema);
