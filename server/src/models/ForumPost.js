const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: [true, 'Reply content is required'],
        maxlength: [2000, 'Reply cannot exceed 2000 characters']
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    isEdited: {
        type: Boolean,
        default: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

const forumPostSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Post title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    content: {
        type: String,
        required: [true, 'Post content is required'],
        maxlength: [5000, 'Content cannot exceed 5000 characters']
    },
    category: {
        type: String,
        enum: ['question', 'discussion', 'announcement', 'resource'],
        default: 'discussion'
    },
    replies: [replySchema],
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    isPinned: {
        type: Boolean,
        default: false
    },
    isLocked: {
        type: Boolean,
        default: false
    },
    isEdited: {
        type: Boolean,
        default: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    views: {
        type: Number,
        default: 0
    },
    moduleIndex: {
        type: Number // optional: link to specific module
    },
    lessonIndex: {
        type: Number // optional: link to specific lesson
    }
}, {
    timestamps: true
});

// Index for efficient queries
forumPostSchema.index({ course: 1, createdAt: -1 });
forumPostSchema.index({ course: 1, isPinned: -1, createdAt: -1 });

module.exports = mongoose.model('ForumPost', forumPostSchema);
