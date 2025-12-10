const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage for course thumbnails
const thumbnailStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'lms/thumbnails',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 800, height: 450, crop: 'fill' }]
    }
});

// Storage for course videos
const videoStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'lms/videos',
        resource_type: 'video',
        allowed_formats: ['mp4', 'mov', 'avi', 'webm']
    }
});

// Storage for documents
const documentStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'lms/documents',
        resource_type: 'raw',
        allowed_formats: ['pdf', 'doc', 'docx', 'ppt', 'pptx']
    }
});

// Storage for profile images
const profileStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'lms/profiles',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 200, height: 200, crop: 'fill', gravity: 'face' }]
    }
});

// Multer upload instances
const uploadThumbnail = multer({ storage: thumbnailStorage });
const uploadVideo = multer({ storage: videoStorage });
const uploadDocument = multer({ storage: documentStorage });
const uploadProfile = multer({ storage: profileStorage });

module.exports = {
    cloudinary,
    uploadThumbnail,
    uploadVideo,
    uploadDocument,
    uploadProfile
};
