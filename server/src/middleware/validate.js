const Joi = require('joi');

// Validation middleware factory
const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, { abortEarly: false });
        if (error) {
            const messages = error.details.map(detail => detail.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: messages
            });
        }
        next();
    };
};

// Auth schemas
const registerSchema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('student', 'instructor').default('student')
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

const updateProfileSchema = Joi.object({
    name: Joi.string().min(2).max(50),
    bio: Joi.string().max(500),
    avatar: Joi.string().uri()
});

const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).required()
});

// Course schemas
const createCourseSchema = Joi.object({
    title: Joi.string().min(5).max(100).required(),
    description: Joi.string().min(20).max(2000).required(),
    shortDescription: Joi.string().max(200),
    category: Joi.string().valid('development', 'business', 'design', 'marketing', 'photography', 'music', 'health', 'other').required(),
    level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'all-levels'),
    language: Joi.string(),
    price: Joi.number().min(0),
    requirements: Joi.array().items(Joi.string()),
    whatYouWillLearn: Joi.array().items(Joi.string()),
    tags: Joi.array().items(Joi.string())
});

const updateCourseSchema = Joi.object({
    title: Joi.string().min(5).max(100),
    description: Joi.string().min(20).max(2000),
    shortDescription: Joi.string().max(200),
    category: Joi.string().valid('development', 'business', 'design', 'marketing', 'photography', 'music', 'health', 'other'),
    level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'all-levels'),
    language: Joi.string(),
    price: Joi.number().min(0),
    requirements: Joi.array().items(Joi.string()),
    whatYouWillLearn: Joi.array().items(Joi.string()),
    tags: Joi.array().items(Joi.string()),
    isPublished: Joi.boolean()
});

// Module schemas
const moduleSchema = Joi.object({
    title: Joi.string().min(3).max(100).required(),
    description: Joi.string().max(500)
});

// Lesson schemas
const lessonSchema = Joi.object({
    title: Joi.string().min(3).max(100).required(),
    type: Joi.string().valid('video', 'text', 'document', 'quiz').required(),
    content: Joi.object({
        text: Joi.string(),
        videoUrl: Joi.string().uri(),
        videoDuration: Joi.number(),
        documentUrl: Joi.string().uri(),
        documentName: Joi.string(),
        quizId: Joi.string()
    }),
    isFree: Joi.boolean(),
    duration: Joi.number()
});

// Quiz schemas
const quizSchema = Joi.object({
    title: Joi.string().min(3).max(100).required(),
    description: Joi.string().max(500),
    timeLimit: Joi.number().min(0),
    passingScore: Joi.number().min(0).max(100),
    maxAttempts: Joi.number().min(0),
    shuffleQuestions: Joi.boolean(),
    showCorrectAnswers: Joi.boolean(),
    isFinalQuiz: Joi.boolean()
});

const questionSchema = Joi.object({
    questionText: Joi.string().required(),
    questionType: Joi.string().valid('multiple-choice', 'true-false', 'short-answer').required(),
    options: Joi.array().items(Joi.object({
        text: Joi.string().required(),
        isCorrect: Joi.boolean().required()
    })),
    correctAnswer: Joi.string(),
    points: Joi.number().min(1),
    explanation: Joi.string()
});

// Forum schemas
const forumPostSchema = Joi.object({
    title: Joi.string().min(5).max(200).required(),
    content: Joi.string().min(10).max(5000).required(),
    category: Joi.string().valid('question', 'discussion', 'announcement', 'resource'),
    moduleIndex: Joi.number(),
    lessonIndex: Joi.number()
});

const replySchema = Joi.object({
    content: Joi.string().min(1).max(2000).required()
});

module.exports = {
    validate,
    registerSchema,
    loginSchema,
    updateProfileSchema,
    changePasswordSchema,
    createCourseSchema,
    updateCourseSchema,
    moduleSchema,
    lessonSchema,
    quizSchema,
    questionSchema,
    forumPostSchema,
    replySchema
};
