const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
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
    enrolledAt: {
        type: Date,
        default: Date.now
    },
    paymentStatus: {
        type: String,
        enum: ['free', 'pending', 'completed', 'refunded', 'failed'],
        default: 'free'
    },
    paymentMethod: {
        type: String,
        enum: ['free', 'stripe', 'razorpay'],
        default: 'free'
    },
    paymentId: String,
    amount: {
        type: Number,
        default: 0
    },
    currency: {
        type: String,
        default: 'USD'
    },
    refundReason: String,
    refundedAt: Date
}, {
    timestamps: true
});

// Compound index for uniqueness per user-course
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
