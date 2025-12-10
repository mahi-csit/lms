import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useThemeStore, useAuthStore } from './store';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyCertificate from './pages/VerifyCertificate';

// Protected Pages
import Dashboard from './pages/dashboard/Dashboard';
import MyCourses from './pages/dashboard/MyCourses';
import CourseLearn from './pages/CourseLearn';
import Profile from './pages/dashboard/Profile';
import Certificates from './pages/dashboard/Certificates';

// Instructor Pages
import InstructorCourses from './pages/instructor/InstructorCourses';
import CreateCourse from './pages/instructor/CreateCourse';
import EditCourse from './pages/instructor/EditCourse';
import CourseAnalytics from './pages/instructor/CourseAnalytics';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageCourses from './pages/admin/ManageCourses';

// Payment
import PaymentSuccess from './pages/PaymentSuccess';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
    const { isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(user?.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

function App() {
    const { theme, setTheme } = useThemeStore();

    useEffect(() => {
        // Initialize theme on app load
        const savedTheme = localStorage.getItem('theme-storage');
        if (savedTheme) {
            try {
                const parsed = JSON.parse(savedTheme);
                setTheme(parsed.state.theme);
            } catch (e) {
                setTheme('light');
            }
        }
    }, []);

    return (
        <div className="min-h-screen bg-base-100 text-base-content">
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<MainLayout />}>
                    <Route index element={<Home />} />
                    <Route path="courses" element={<Courses />} />
                    <Route path="courses/:slug" element={<CourseDetails />} />
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />
                    <Route path="forgot-password" element={<ForgotPassword />} />
                    <Route path="reset-password/:token" element={<ResetPassword />} />
                    <Route path="verify/:certificateNumber" element={<VerifyCertificate />} />
                    <Route path="payment/success" element={<PaymentSuccess />} />
                </Route>

                {/* Protected Dashboard Routes */}
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <DashboardLayout />
                    </ProtectedRoute>
                }>
                    <Route index element={<Dashboard />} />
                    <Route path="my-courses" element={<MyCourses />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="certificates" element={<Certificates />} />
                </Route>

                {/* Course Learning */}
                <Route path="/learn/:courseId" element={
                    <ProtectedRoute>
                        <CourseLearn />
                    </ProtectedRoute>
                } />

                {/* Instructor Routes */}
                <Route path="/instructor" element={
                    <ProtectedRoute roles={['instructor', 'admin']}>
                        <DashboardLayout />
                    </ProtectedRoute>
                }>
                    <Route path="courses" element={<InstructorCourses />} />
                    <Route path="courses/new" element={<CreateCourse />} />
                    <Route path="courses/:id/edit" element={<EditCourse />} />
                    <Route path="courses/:id/analytics" element={<CourseAnalytics />} />
                </Route>

                {/* Admin Routes */}
                <Route path="/admin" element={
                    <ProtectedRoute roles={['admin']}>
                        <DashboardLayout />
                    </ProtectedRoute>
                }>
                    <Route index element={<AdminDashboard />} />
                    <Route path="users" element={<ManageUsers />} />
                    <Route path="courses" element={<ManageCourses />} />
                </Route>

                {/* Catch all */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    );
}

export default App;
