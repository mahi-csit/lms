const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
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
    certificateNumber: {
        type: String,
        unique: true,
        required: true
    },
    issueDate: {
        type: Date,
        default: Date.now
    },
    completionDate: {
        type: Date,
        required: true
    },
    finalQuizScore: {
        type: Number
    },
    pdfUrl: {
        type: String
    },
    verificationUrl: {
        type: String
    }
}, {
    timestamps: true
});

// Generate unique certificate number
certificateSchema.pre('save', function (next) {
    if (!this.certificateNumber) {
        const prefix = 'CERT';
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        this.certificateNumber = `${prefix}-${timestamp}-${random}`;
    }
    next();
});

// Compound index to ensure one certificate pet user per course
certificateSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Certificate', certificateSchema);
