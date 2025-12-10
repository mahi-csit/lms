const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (options) => {
    const mailOptions = {
        from: `LMS Platform <${process.env.EMAIL_FROM}>`,
        to: options.email,
        subject: options.subject,
        html: options.html
    };

    await transporter.sendMail(mailOptions);
};

// Email templates
const emailTemplates = {
    welcome: (name) => ({
        subject: 'Welcome to LMS Platform!',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">Welcome to LMS!</h1>
        <p>Hi ${name},</p>
        <p>Thank you for joining our learning platform. We're excited to have you on board!</p>
        <p>Start exploring our courses and begin your learning journey today.</p>
        <a href="${process.env.CLIENT_URL}/courses" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Browse Courses</a>
        <p style="margin-top: 24px;">Happy Learning!</p>
      </div>
    `
    }),

    passwordReset: (name, resetUrl) => ({
        subject: 'Password Reset Request',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">Password Reset</h1>
        <p>Hi ${name},</p>
        <p>You requested a password reset. Click the button below to reset your password:</p>
        <a href="${resetUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Reset Password</a>
        <p style="margin-top: 24px;">This link will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `
    }),

    enrollmentConfirmation: (name, courseTitle) => ({
        subject: `Enrollment Confirmed: ${courseTitle}`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">Enrollment Confirmed!</h1>
        <p>Hi ${name},</p>
        <p>You have successfully enrolled in <strong>${courseTitle}</strong>.</p>
        <p>Start learning now and track your progress as you complete each lesson.</p>
        <a href="${process.env.CLIENT_URL}/my-courses" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Go to My Courses</a>
        <p style="margin-top: 24px;">Happy Learning!</p>
      </div>
    `
    }),

    certificateReady: (name, courseTitle, certificateUrl) => ({
        subject: `Congratulations! Certificate Ready: ${courseTitle}`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">🎉 Congratulations!</h1>
        <p>Hi ${name},</p>
        <p>You have successfully completed <strong>${courseTitle}</strong>!</p>
        <p>Your certificate is ready to download.</p>
        <a href="${certificateUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Download Certificate</a>
        <p style="margin-top: 24px;">Keep up the great work!</p>
      </div>
    `
    })
};

module.exports = { sendEmail, emailTemplates };
