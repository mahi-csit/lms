const express = require('express');
const router = express.Router();
const ForumPost = require('../models/ForumPost');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');
const { validate, forumPostSchema, replySchema } = require('../middleware/validate');

// @desc    Get forum posts for a course
// @route   GET /api/forums/course/:courseId
// @access  Private
router.get('/course/:courseId', protect, async (req, res, next) => {
    try {
        const { category, sort, page = 1, limit = 20 } = req.query;

        const query = { course: req.params.courseId, isDeleted: false };
        if (category) query.category = category;

        let sortOption = { isPinned: -1, createdAt: -1 };
        if (sort === 'popular') sortOption = { isPinned: -1, views: -1 };
        if (sort === 'likes') sortOption = { isPinned: -1, 'likes.length': -1 };

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const posts = await ForumPost.find(query)
            .populate('author', 'name avatar role')
            .sort(sortOption)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await ForumPost.countDocuments(query);

        res.json({
            success: true,
            data: posts,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get single post
// @route   GET /api/forums/:id
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
    try {
        const post = await ForumPost.findById(req.params.id)
            .populate('author', 'name avatar role')
            .populate('replies.author', 'name avatar role');

        if (!post || post.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Increment views
        post.views += 1;
        await post.save();

        res.json({
            success: true,
            data: post
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Create post
// @route   POST /api/forums/course/:courseId
// @access  Private
router.post('/course/:courseId', protect, validate(forumPostSchema), async (req, res, next) => {
    try {
        // Check if user is enrolled or is instructor
        const course = await Course.findById(req.params.courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        const isInstructor = course.instructor.toString() === req.user.id;
        const isEnrolled = course.enrollments.includes(req.user.id);

        if (!isInstructor && !isEnrolled && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'You must be enrolled to post in this forum'
            });
        }

        // Only instructors can create announcements
        if (req.body.category === 'announcement' && !isInstructor && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only instructors can create announcements'
            });
        }

        const post = await ForumPost.create({
            ...req.body,
            course: req.params.courseId,
            author: req.user.id
        });

        await post.populate('author', 'name avatar role');

        // Emit real-time notification
        const io = req.app.get('io');
        io.to(`course-${req.params.courseId}`).emit('new-forum-post', {
            post,
            courseId: req.params.courseId
        });

        res.status(201).json({
            success: true,
            data: post
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Add reply
// @route   POST /api/forums/:id/replies
// @access  Private
router.post('/:id/replies', protect, validate(replySchema), async (req, res, next) => {
    try {
        const post = await ForumPost.findById(req.params.id);

        if (!post || post.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        if (post.isLocked && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'This post is locked'
            });
        }

        post.replies.push({
            author: req.user.id,
            content: req.body.content
        });

        await post.save();
        await post.populate('replies.author', 'name avatar role');

        // Emit real-time notification
        const io = req.app.get('io');
        io.to(`course-${post.course}`).emit('new-forum-reply', {
            postId: post._id,
            reply: post.replies[post.replies.length - 1]
        });

        res.json({
            success: true,
            data: post.replies[post.replies.length - 1]
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Like post
// @route   POST /api/forums/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res, next) => {
    try {
        const post = await ForumPost.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const likeIndex = post.likes.indexOf(req.user.id);
        if (likeIndex > -1) {
            post.likes.splice(likeIndex, 1);
        } else {
            post.likes.push(req.user.id);
        }

        await post.save();

        res.json({
            success: true,
            data: { likes: post.likes.length, liked: likeIndex === -1 }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Like reply
// @route   POST /api/forums/:id/replies/:replyId/like
// @access  Private
router.post('/:id/replies/:replyId/like', protect, async (req, res, next) => {
    try {
        const post = await ForumPost.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const reply = post.replies.id(req.params.replyId);
        if (!reply) {
            return res.status(404).json({
                success: false,
                message: 'Reply not found'
            });
        }

        const likeIndex = reply.likes.indexOf(req.user.id);
        if (likeIndex > -1) {
            reply.likes.splice(likeIndex, 1);
        } else {
            reply.likes.push(req.user.id);
        }

        await post.save();

        res.json / ({
            success: true,
            data: { likes: reply.likes.length, liked: likeIndex === -1 }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Pin/Unpin post (instructor only)
// @route   PUT /api/forums/:id/pin
// @access  Private (Instructor)
router.put('/:id/pin', protect, async (req, res, next) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        const course = await Course.findById(post.course);

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only instructors can pin posts'
            });
        }

        post.isPinned = !post.isPinned;
        await post.save();

        res.json({
            success: true,
            data: { isPinned: post.isPinned }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Lock/Unlock post (instructor only)
// @route   PUT /api/forums/:id/lock
// @access  Private (Instructor)
router.put('/:id/lock', protect, async (req, res, next) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        const course = await Course.findById(post.course);

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only instructors can lock posts'
            });
        }

        post.isLocked = !post.isLocked;
        await post.save();

        res.json({
            success: true,
            data: { isLocked: post.isLocked }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Delete post (author or instructor)
// @route   DELETE /api/forums/:id
// @access  Private
router.delete('/:id', protect, async (req, res, next) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        const course = await Course.findById(post.course);

        const isAuthor = post.author.toString() === req.user.id;
        const isInstructor = course.instructor.toString() === req.user.id;

        if (!isAuthor && !isInstructor && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        post.isDeleted = true;
        await post.save();

        res.json({
            success: true,
            message: 'Post deleted'
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
