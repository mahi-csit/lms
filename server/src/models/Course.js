const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Lesson title is required'],
        trim: true
    },
    type: {
        type: String,
        enum: ['video', 'text', 'document', 'quiz'],
        required: true
    },
    content: {
        // For text type
        text: String,
        // For video type
        videoUrl: String,
        videoDuration: Number, // in seconds
        // For document type
        documentUrl: String,
        documentName: String,
        // For quiz type
        quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' }
    },
    order: {
        type: Number,
        required: true
    },
    isFree: {
        type: Boolean,
        default: false
    },
    duration: {
        type: Number, // estimated duration in minutes
        default: 0
    }
}, { timestamps: true });

const moduleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Module title is required'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    order: {
        type: Number,
        required: true
    },
    lessons: [lessonSchema]
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Course title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    slug: {
        type: String,
        unique: true
    },
    description: {
        type: String,
        required: [true, 'Course description is required'],
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    shortDescription: {
        type: String,
        maxlength: [200, 'Short description cannot exceed 200 characters']
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    thumbnail: {
        type: String,
        default: ''
    },
    previewVideo: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['development', 'business', 'design', 'marketing', 'photography', 'music', 'health', 'other']
    },
    level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'all-levels'],
        default: 'all-levels'
    },
    language: {
        type: String,
        default: 'English'
    },
    price: {
        type: Number,
        default: 0,
        min: [0, 'Price cannot be negative']
    },
    originalPrice: {
        type: Number,
        default: 0
    },
    isFree: {
        type: Boolean,
        default: true
    },
    modules: [moduleSchema],
    totalDuration: {
        type: Number, // in minutes
        default: 0
    },
    totalLessons: {
        type: Number,
        default: 0
    },
    enrollments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    enrollmentCount: {
        type: Number,
        default: 0
    },
    ratings: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        review: String,
        createdAt: { type: Date, default: Date.now }
    }],
    averageRating: {
        type: Number,
        default: 0
    },
    requirements: [{
        type: String
    }],
    whatYouWillLearn: [{
        type: String
    }],
    tags: [{
        type: String
    }],
    isPublished: {
        type: Boolean,
        default: false
    },
    isApproved: {
        type: Boolean,
        default: false
    },
    liveClasses: [{
        title: String,
        description: String,
        scheduledAt: Date,
        duration: Number, // minutes
        meetingLink: String,
        isCompleted: { type: Boolean, default: false }
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Create slug from title
courseSchema.pre('save', function (next) {
    if (this.isModified('title')) {
        this.slug = this.title
            .toLowerCase()
            .replace(/[^a-zA-Z0-9 ]/g, '')
            .replace(/\s+/g, '-')
            + '-' + Date.now().toString(36);
    }
    next();
});

// Calculate totals before saving
courseSchema.pre('save', function (next) {
    let totalLessons = 0;
    let totalDuration = 0;

    this.modules.forEach(module => {
        totalLessons += module.lessons.length;
        module.lessons.forEach(lesson => {
            totalDuration += lesson.duration || 0;
        });
    });

    this.totalLessons = totalLessons;
    this.totalDuration = totalDuration;
    this.isFree = this.price === 0;

    next();
});

// Calculate average rating
courseSchema.methods.calculateAverageRating = function () {
    if (this.ratings.length === 0) {
        this.averageRating = 0;
    } else {
        const sum = this.ratings.reduce((acc, r) => acc + r.rating, 0);
        this.averageRating = Math.round((sum / this.ratings.length) * 10) / 10;
    }
    return this.save();
};

// Index for search
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ category: 1, level: 1, isPublished: 1 });

module.exports = mongoose.model('Course', courseSchema);
