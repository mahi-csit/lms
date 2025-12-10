const PDFDocument = require('pdfkit');
const { cloudinary } = require('../config/cloudinary');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const generateCertificate = async (userData, courseData, certificateNumber) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({
                layout: 'landscape',
                size: 'A4',
                margin: 50
            });

            const chunks = [];
            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', async () => {
                try {
                    const pdfBuffer = Buffer.concat(chunks);

                    // Upload to Cloudinary
                    const uploadResult = await new Promise((res, rej) => {
                        cloudinary.uploader.upload_stream(
                            {
                                resource_type: 'raw',
                                folder: 'lms/certificates',
                                public_id: `certificate-${certificateNumber}`,
                                format: 'pdf'
                            },
                            (error, result) => {
                                if (error) rej(error);
                                else res(result);
                            }
                        ).end(pdfBuffer);
                    });

                    resolve(uploadResult.secure_url);
                } catch (uploadError) {
                    reject(uploadError);
                }
            });

            // Certificate design
            const pageWidth = doc.page.width;
            const pageHeight = doc.page.height;

            // Background gradient effect (using rectangles)
            doc.rect(0, 0, pageWidth, pageHeight).fill('#f8fafc');

            // Border
            doc.rect(30, 30, pageWidth - 60, pageHeight - 60)
                .lineWidth(3)
                .stroke('#6366f1');

            doc.rect(40, 40, pageWidth - 80, pageHeight - 80)
                .lineWidth(1)
                .stroke('#a5b4fc');

            // Header
            doc.fontSize(16)
                .fillColor('#64748b')
                .text('CERTIFICATE OF COMPLETION', 0, 80, { align: 'center' });

            // Main title
            doc.fontSize(42)
                .fillColor('#1e293b')
                .font('Helvetica-Bold')
                .text('Certificate', 0, 120, { align: 'center' });

            // Decorative line
            doc.moveTo(pageWidth / 2 - 100, 175)
                .lineTo(pageWidth / 2 + 100, 175)
                .lineWidth(2)
                .stroke('#6366f1');

            // "This certifies that"
            doc.fontSize(14)
                .fillColor('#64748b')
                .font('Helvetica')
                .text('This is to certify that', 0, 200, { align: 'center' });

            // Recipient name
            doc.fontSize(32)
                .fillColor('#6366f1')
                .font('Helvetica-Bold')
                .text(userData.name, 0, 230, { align: 'center' });

            // "has successfully completed"
            doc.fontSize(14)
                .fillColor('#64748b')
                .font('Helvetica')
                .text('has successfully completed the course', 0, 280, { align: 'center' });

            // Course title
            doc.fontSize(24)
                .fillColor('#1e293b')
                .font('Helvetica-Bold')
                .text(courseData.title, 0, 310, { align: 'center' });

            // Instructor info
            doc.fontSize(12)
                .fillColor('#64748b')
                .font('Helvetica')
                .text(`Instructor: ${courseData.instructorName}`, 0, 360, { align: 'center' });

            // Date and certificate number
            const issueDate = new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            doc.fontSize(11)
                .fillColor('#94a3b8')
                .text(`Issue Date: ${issueDate}`, 100, 420);

            doc.text(`Certificate ID: ${certificateNumber}`, pageWidth - 300, 420);

            // Signature line
            doc.moveTo(pageWidth / 2 - 80, 470)
                .lineTo(pageWidth / 2 + 80, 470)
                .lineWidth(1)
                .stroke('#cbd5e1');

            doc.fontSize(10)
                .fillColor('#64748b')
                .text('Authorized Signature', 0, 480, { align: 'center' });

            // Verification URL
            doc.fontSize(8)
                .fillColor('#94a3b8')
                .text(
                    `Verify at: ${process.env.CLIENT_URL}/verify/${certificateNumber}`,
                    0,
                    pageHeight - 70,
                    { align: 'center' }
                );

            doc.end();
        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { generateCertificate };
