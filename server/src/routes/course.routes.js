const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { validate, createCourseSchema, updateCourseSchema, moduleSchema, lessonSchema } = require('../middleware/validate');
const { uploadThumbnail, uploadVideo, uploadDocument } = require('../config/cloudinary');

// @desc    Get all published courses
// @route   GET /api/courses
// @access  Public
router.get('/', optionalAuth, async (req, res, next) => {
    try {
        const {
            search,
            category,
            level,
            price,
            sort,
            page = 1,
            limit = 12
        } = req.query;

        // Build query
        const query = { isPublished: true, isApproved: true };

        if (search) {
            query.$text = { $search: search };
        }

        if (category) {
            query.category = category;
        }

        if (level) {
            query.level = level;
        }

        if (price === 'free') {
            query.isFree = true;
        } else if (price === 'paid') {
            query.isFree = false;
        }

        // Sort options
        let sortOption = { createdAt: -1 };
        if (sort === 'popular') {
            sortOption = { enrollmentCount: -1 };
        } else if (sort === 'rating') {
            sortOption = { averageRating: -1 };
        } else if (sort === 'newest') {
            sortOption = { createdAt: -1 };
        } else if (sort === 'price-low') {
            sortOption = { price: 1 };
        } else if (sort === 'price-high') {
            sortOption = { price: -1 };
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const courses = await Course.find(query)
            .populate('instructor', 'name avatar')
            .select('-modules')
            .sort(sortOption)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Course.countDocuments(query);

        res.json({
            success: true,
            data: courses,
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

// @desc    Get featured courses
// @route   GET /api/courses/featured
// @access  Public
router.get('/featured', async (req, res, next) => {
    try {
        const courses = await Course.find({ isPublished: true, isApproved: true })
            .populate('instructor', 'name avatar')
            .select('-modules')
            .sort({ enrollmentCount: -1, averageRating: -1 })
            .limit(8);

        res.json({
            success: true,
            data: courses
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('instructor', 'name avatar bio');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is enrolled
        let isEnrolled = false;
        if (req.user) {
            isEnrolled = course.enrollments.includes(req.user.id);
        }

        // Hide lesson content if not enrolled (except free lessons)
        const courseData = course.toObject();
        if (!isEnrolled && course.instructor._id.toString() !== req.user?.id) {
            courseData.modules = courseData.modules.map(module => ({
                ...module,
                lessons: module.lessons.map(lesson => ({
                    _id: lesson._id,
                    title: lesson.title,
                    type: lesson.type,
                    duration: lesson.duration,
                    isFree: lesson.isFree,
                    order: lesson.order,
                    content: lesson.isFree ? lesson.content : undefined
                }))
            }));
        }

        res.json({
            success: true,
            data: { ...courseData, isEnrolled }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get course by slug
// @route   GET /api/courses/slug/:slug
// @access  Public
router.get('/slug/:slug', optionalAuth, async (req, res, next) => {
    try {
        const course = await Course.findOne({ slug: req.params.slug })
            .populate('instructor', 'name avatar bio');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        let isEnrolled = false;
        if (req.user) {
            isEnrolled = course.enrollments.includes(req.user.id);
        }

        res.json({
            success: true,
            data: { ...course.toObject(), isEnrolled }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Create course
// @route   POST /api/courses
// @access  Private (Instructor)
router.post('/', protect, authorize('instructor', 'admin'), validate(createCourseSchema), async (req, res, next) => {
    try {
        req.body.instructor = req.user.id;

        const course = await Course.create(req.body);

        // Add to instructor's created courses
        await User.findByIdAndUpdate(req.user.id, {
            $push: { createdCourses: course._id }
        });

        res.status(201).json({
            success: true,
            data: course
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Course Owner)
router.put('/:id', protect, authorize('instructor', 'admin'), validate(updateCourseSchema), async (req, res, next) => {
    try {
        let course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check ownership
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this course'
            });
        }

        course = await Course.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.json({
            success: true,
            data: course
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Course Owner)
router.delete('/:id', protect, authorize('instructor', 'admin'), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this course'
            });
        }

        await course.deleteOne();

        // Remove from instructor's created courses
        await User.findByIdAndUpdate(req.user.id, {
            $pull: { createdCourses: course._id }
        });

        res.json({
            success: true,
            message: 'Course deleted'
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Upload course thumbnail
// @route   POST /api/courses/:id/thumbnail
// @access  Private (Course Owner)
router.post('/:id/thumbnail', protect, authorize('instructor', 'admin'), uploadThumbnail.single('thumbnail'), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        course.thumbnail = req.file.path;
        await course.save();

        res.json({
            success: true,
            data: { thumbnail: course.thumbnail }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Add module to course
// @route   POST /api/courses/:id/modules
// @access  Private (Course Owner)
router.post('/:id/modules', protect, authorize('instructor', 'admin'), validate(moduleSchema), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const newModule = {
            title: req.body.title,
            description: req.body.description || '',
            order: course.modules.length,
            lessons: []
        };

        course.modules.push(newModule);
        await course.save();

        res.status(201).json({
            success: true,
            data: course.modules[course.modules.length - 1]
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Update module
// @route   PUT /api/courses/:id/modules/:moduleIndex
// @access  Private (Course Owner)
router.put('/:id/modules/:moduleIndex', protect, authorize('instructor', 'admin'), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const moduleIndex = parseInt(req.params.moduleIndex);
        if (moduleIndex < 0 || moduleIndex >= course.modules.length) {
            return res.status(404).json({
                success: false,
                message: 'Module not found'
            });
        }

        if (req.body.title) course.modules[moduleIndex].title = req.body.title;
        if (req.body.description !== undefined) course.modules[moduleIndex].description = req.body.description;
        if (req.body.order !== undefined) course.modules[moduleIndex].order = req.body.order;

        await course.save();

        res.json({
            success: true,
            data: course.modules[moduleIndex]
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Delete module
// @route   DELETE /api/courses/:id/modules/:moduleIndex
// @access  Private (Course Owner)
router.delete('/:id/modules/:moduleIndex', protect, authorize('instructor', 'admin'), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const moduleIndex = parseInt(req.params.moduleIndex);
        course.modules.splice(moduleIndex, 1);

        // Reorder remaining modules
        course.modules.forEach((m, i) => {
            m.order = i;
        });

        await course.save();

        res.json({
            success: true,
            message: 'Module deleted'
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Add lesson to module
// @route   POST /api/courses/:id/modules/:moduleIndex/lessons
// @access  Private (Course Owner)
router.post('/:id/modules/:moduleIndex/lessons', protect, authorize('instructor', 'admin'), validate(lessonSchema), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const moduleIndex = parseInt(req.params.moduleIndex);
        if (moduleIndex < 0 || moduleIndex >= course.modules.length) {
            return res.status(404).json({
                success: false,
                message: 'Module not found'
            });
        }

        const newLesson = {
            ...req.body,
            order: course.modules[moduleIndex].lessons.length
        };

        course.modules[moduleIndex].lessons.push(newLesson);
        await course.save();

        const lessons = course.modules[moduleIndex].lessons;
        res.status(201).json({
            success: true,
            data: lessons[lessons.length - 1]
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Upload video for lesson
// @route   POST /api/courses/:id/modules/:moduleIndex/lessons/:lessonIndex/video
// @access  Private (Course Owner)
router.post('/:id/modules/:moduleIndex/lessons/:lessonIndex/video', protect, authorize('instructor', 'admin'), uploadVideo.single('video'), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course || course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const moduleIndex = parseInt(req.params.moduleIndex);
        const lessonIndex = parseInt(req.params.lessonIndex);

        course.modules[moduleIndex].lessons[lessonIndex].content.videoUrl = req.file.path;
        await course.save();

        res.json({
            success: true,
            data: { videoUrl: req.file.path }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Upload document for lesson
// @route   POST /api/courses/:id/modules/:moduleIndex/lessons/:lessonIndex/document
// @access  Private (Course Owner)
router.post('/:id/modules/:moduleIndex/lessons/:lessonIndex/document', protect, authorize('instructor', 'admin'), uploadDocument.single('document'), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course || course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const moduleIndex = parseInt(req.params.moduleIndex);
        const lessonIndex = parseInt(req.params.lessonIndex);

        course.modules[moduleIndex].lessons[lessonIndex].content.documentUrl = req.file.path;
        course.modules[moduleIndex].lessons[lessonIndex].content.documentName = req.file.originalname;
        await course.save();

        res.json({
            success: true,
            data: { documentUrl: req.file.path }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Add rating/review
// @route   POST /api/courses/:id/reviews
// @access  Private (Enrolled Students)
router.post('/:id/reviews', protect, async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is enrolled
        if (!course.enrollments.includes(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: 'You must be enrolled to review this course'
            });
        }

        // Check if already reviewed
        const existingReview = course.ratings.find(
            r => r.user.toString() === req.user.id
        );

        if (existingReview) {
            // Update existing review
            existingReview.rating = req.body.rating;
            existingReview.review = req.body.review;
        } else {
            // Add new review
            course.ratings.push({
                user: req.user.id,
                rating: req.body.rating,
                review: req.body.review
            });
        }

        await course.calculateAverageRating();

        res.json({
            success: true,
            data: course.ratings
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Get instructor's courses
// @route   GET /api/courses/instructor/my-courses
// @access  Private (Instructor)
router.get('/instructor/my-courses', protect, authorize('instructor', 'admin'), async (req, res, next) => {
    try {
        const courses = await Course.find({ instructor: req.user.id })
            .select('-modules.lessons.content')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: courses
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Schedule live class
// @route   POST /api/courses/:id/live-class
// @access  Private (Course Owner)
router.post('/:id/live-class', protect, authorize('instructor', 'admin'), async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course || course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        course.liveClasses.push({
            title: req.body.title,
            description: req.body.description,
            scheduledAt: new Date(req.body.scheduledAt),
            duration: req.body.duration,
            meetingLink: req.body.meetingLink
        });

        await course.save();

        // Notify enrolled students
        const io = req.app.get('io');
        io.to(`course-${course._id}`).emit('live-class-scheduled', {
            courseId: course._id,
            liveClass: course.liveClasses[course.liveClasses.length - 1]
        });

        res.json({
            success: true,
            data: course.liveClasses
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
