import axios from 'axios';
import { useAuthStore } from '../store';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message = error.response?.data?.message || 'An error occurred';

        // Handle 401 unauthorized
        if (error.response?.status === 401) {
            useAuthStore.getState().logout();
            window.location.href = '/login';
        }

        return Promise.reject({ message, status: error.response?.status });
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
    changePassword: (data) => api.put('/auth/change-password', data),
};

// User API
export const userAPI = {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (data) => api.put('/users/profile', data),
    uploadAvatar: (formData) => api.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getDashboard: () => api.get('/users/dashboard'),
    getNotifications: () => api.get('/users/notifications'),
    markNotificationRead: (id) => api.put(`/users/notifications/${id}/read`),
    markAllNotificationsRead: () => api.put('/users/notifications/read-all'),
    getInstructor: (id) => api.get(`/users/instructors/${id}`),
};

// Course API
export const courseAPI = {
    getAll: (params) => api.get('/courses', { params }),
    getFeatured: () => api.get('/courses/featured'),
    getById: (id) => api.get(`/courses/${id}`),
    getBySlug: (slug) => api.get(`/courses/slug/${slug}`),
    create: (data) => api.post('/courses', data),
    update: (id, data) => api.put(`/courses/${id}`, data),
    delete: (id) => api.delete(`/courses/${id}`),
    uploadThumbnail: (id, formData) => api.post(`/courses/${id}/thumbnail`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getMyCourses: () => api.get('/courses/instructor/my-courses'),
    addReview: (id, data) => api.post(`/courses/${id}/reviews`, data),
    // Modules
    addModule: (courseId, data) => api.post(`/courses/${courseId}/modules`, data),
    updateModule: (courseId, moduleIndex, data) => api.put(`/courses/${courseId}/modules/${moduleIndex}`, data),
    deleteModule: (courseId, moduleIndex) => api.delete(`/courses/${courseId}/modules/${moduleIndex}`),
    // Lessons
    addLesson: (courseId, moduleIndex, data) => api.post(`/courses/${courseId}/modules/${moduleIndex}/lessons`, data),
    uploadVideo: (courseId, moduleIndex, lessonIndex, formData) =>
        api.post(`/courses/${courseId}/modules/${moduleIndex}/lessons/${lessonIndex}/video`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    uploadDocument: (courseId, moduleIndex, lessonIndex, formData) =>
        api.post(`/courses/${courseId}/modules/${moduleIndex}/lessons/${lessonIndex}/document`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    // Live classes
    scheduleLiveClass: (courseId, data) => api.post(`/courses/${courseId}/live-class`, data),
};

// Enrollment API
export const enrollmentAPI = {
    enrollFree: (courseId) => api.post(`/enrollments/${courseId}`),
    getMyEnrollments: () => api.get('/enrollments'),
    checkStatus: (courseId) => api.get(`/enrollments/${courseId}/status`),
};

// Progress API
export const progressAPI = {
    get: (courseId) => api.get(`/progress/${courseId}`),
    getAll: () => api.get('/progress'),
    completeLesson: (courseId, moduleIndex, lessonIndex) =>
        api.post(`/progress/${courseId}/complete`, { moduleIndex, lessonIndex }),
    updateLastAccessed: (courseId, moduleIndex, lessonIndex) =>
        api.put(`/progress/${courseId}/last-accessed`, { moduleIndex, lessonIndex }),
    addTime: (courseId, seconds) => api.post(`/progress/${courseId}/time`, { seconds }),
};

// Quiz API
export const quizAPI = {
    get: (id) => api.get(`/quizzes/${id}`),
    getCourseQuizzes: (courseId) => api.get(`/quizzes/course/${courseId}`),
    create: (data) => api.post('/quizzes', data),
    addQuestion: (id, data) => api.post(`/quizzes/${id}/questions`, data),
    submit: (id, data) => api.post(`/quizzes/${id}/submit`, data),
    getLeaderboard: (id) => api.get(`/quizzes/${id}/leaderboard`),
};

// Forum API
export const forumAPI = {
    getPosts: (courseId, params) => api.get(`/forums/course/${courseId}`, { params }),
    getPost: (id) => api.get(`/forums/${id}`),
    createPost: (courseId, data) => api.post(`/forums/course/${courseId}`, data),
    addReply: (id, data) => api.post(`/forums/${id}/replies`, data),
    likePost: (id) => api.post(`/forums/${id}/like`),
    likeReply: (postId, replyId) => api.post(`/forums/${postId}/replies/${replyId}/like`),
    pinPost: (id) => api.put(`/forums/${id}/pin`),
    lockPost: (id) => api.put(`/forums/${id}/lock`),
    deletePost: (id) => api.delete(`/forums/${id}`),
};

// Payment API
export const paymentAPI = {
    createCheckoutSession: (courseId) => api.post('/payments/create-checkout-session', { courseId }),
    verifyPayment: (sessionId) => api.get(`/payments/verify/${sessionId}`),
    getHistory: () => api.get('/payments/history'),
};

// Certificate API
export const certificateAPI = {
    generate: (courseId) => api.post(`/certificates/generate/${courseId}`),
    getAll: () => api.get('/certificates'),
    verify: (certificateNumber) => api.get(`/certificates/verify/${certificateNumber}`),
    download: (id) => api.get(`/certificates/${id}/download`),
};

// Admin API
export const adminAPI = {
    getStats: () => api.get('/admin/stats'),
    getUsers: (params) => api.get('/admin/users', { params }),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
    getPendingCourses: () => api.get('/admin/courses/pending'),
    approveCourse: (id, approved) => api.put(`/admin/courses/${id}/approve`, { approved }),
    getCourses: (params) => api.get('/admin/courses', { params }),
    deleteCourse: (id) => api.delete(`/admin/courses/${id}`),
};

export default api;
