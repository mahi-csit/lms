const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const { protect } = require('../middleware/auth');
const { sendEmail, emailTemplates } = require('../utils/email');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Create Stripe checkout session
// @route   POST /api/payments/create-checkout-session
// @access  Private
router.post('/create-checkout-session', protect, async (req, res, next) => {
    try {
        const { courseId } = req.body;

        const course = await Course.findById(courseId).populate('instructor', 'name');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (course.isFree) {
            return res.status(400).json({
                success: false,
                message: 'This is a free course. No payment needed.'
            });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            user: req.user.id,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: 'Already enrolled in this course'
            });
        }

        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            customer_email: req.user.email,
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: course.title,
                            description: course.shortDescription || course.description.substring(0, 200),
                            images: course.thumbnail ? [course.thumbnail] : []
                        },
                        unit_amount: Math.round(course.price * 100) // Stripe uses cents
                    },
                    quantity: 1
                }
            ],
            metadata: {
                courseId: course._id.toString(),
                userId: req.user.id
            },
            success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/courses/${course.slug}`
        });

        res.json({
            success: true,
            data: { sessionId: session.id, url: session.url }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Stripe webhook handler
// @route   POST /api/payments/webhook
// @access  Public (Stripe)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'checkout.session.completed':
            const session = event.data.object;
            await handleSuccessfulPayment(session);
            break;
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

// Handle successful payment
async function handleSuccessfulPayment(session) {
    try {
        const { courseId, userId } = session.metadata;

        const course = await Course.findById(courseId);
        const user = await User.findById(userId);

        if (!course || !user) {
            console.error('Course or user not found for payment:', session.id);
            return;
        }

        // Create enrollment
        await Enrollment.create({
            user: userId,
            course: courseId,
            paymentStatus: 'completed',
            paymentMethod: 'stripe',
            paymentId: session.payment_intent,
            amount: session.amount_total / 100,
            currency: session.currency.toUpperCase()
        });

        // Add user to course enrollments
        course.enrollments.push(userId);
        course.enrollmentCount += 1;
        await course.save();

        // Add course to user's enrolled courses
        user.enrolledCourses.push(courseId);
        await user.save();

        // Create progress record
        await Progress.create({
            user: userId,
            course: courseId
        });

        // Send enrollment email
        try {
            const template = emailTemplates.enrollmentConfirmation(user.name, course.title);
            await sendEmail({
                email: user.email,
                subject: template.subject,
                html: template.html
            });
        } catch (emailError) {
            console.error('Enrollment email failed:', emailError);
        }
    } catch (error) {
        console.error('Error handling successful payment:', error);
    }
}

// @desc    Verify payment success
// @route   GET /api/payments/verify/:sessionId
// @access  Private
router.get('/verify/:sessionId', protect, async (req, res, next) => {
    try {
        const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);

        if (session.payment_status === 'paid') {
            const enrollment = await Enrollment.findOne({
                user: req.user.id,
                course: session.metadata.courseId
            }).populate('course', 'title slug thumbnail');

            res.json({
                success: true,
                data: {
                    status: 'success',
                    enrollment
                }
            });
        } else {
            res.json({
                success: false,
                data: { status: session.payment_status }
            });
        }
    } catch (error) {
        next(error);
    }
});

// @desc    Get user's payment history
// @route   GET /api/payments/history
// @access  Private
router.get('/history', protect, async (req, res, next) => {
    try {
        const enrollments = await Enrollment.find({
            user: req.user.id,
            paymentMethod: { $ne: 'free' }
        })
            .populate('course', 'title thumbnail slug')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: enrollments
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
