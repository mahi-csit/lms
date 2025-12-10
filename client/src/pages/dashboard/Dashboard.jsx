import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { userAPI } from '../../services/api';
import { useAuthStore } from '../../store';
import {
    BookOpenIcon,
    AcademicCapIcon,
    TrophyIcon,
    ClockIcon,
    ArrowTrendingUpIcon,
    PlayCircleIcon
} from '@heroicons/react/24/outline';

export default function Dashboard() {
    const { user } = useAuthStore();

    const { data: dashboardData, isLoading } = useQuery({
        queryKey: ['dashboard'],
        queryFn: userAPI.getDashboard
    });

    const stats = dashboardData?.data?.stats;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    return (
        <>
            <Helmet>
                <title>Dashboard - LearnHub</title>
            </Helmet>

            <div className="space-y-8">
                {/* Welcome */}
                <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-8 text-white">
                    <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.name}! 👋</h1>
                    <p className="opacity-80">Here's an overview of your learning journey.</p>
                </div>

                {/* Stats Grid */}
                {user?.role === 'student' && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                                        <BookOpenIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats?.enrolledCourses || 0}</p>
                                        <p className="text-sm text-base-content/60">Enrolled</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-success/10 text-success">
                                        <AcademicCapIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats?.completedCourses || 0}</p>
                                        <p className="text-sm text-base-content/60">Completed</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-warning/10 text-warning">
                                        <TrophyIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats?.certificatesEarned || 0}</p>
                                        <p className="text-sm text-base-content/60">Certificates</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-info/10 text-info">
                                        <ArrowTrendingUpIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats?.inProgressCourses || 0}</p>
                                        <p className="text-sm text-base-content/60">In Progress</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {user?.role === 'instructor' && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <p className="text-2xl font-bold">{stats?.totalCourses || 0}</p>
                                <p className="text-sm text-base-content/60">Total Courses</p>
                            </div>
                        </div>
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <p className="text-2xl font-bold">{stats?.totalStudents || 0}</p>
                                <p className="text-sm text-base-content/60">Total Students</p>
                            </div>
                        </div>
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <p className="text-2xl font-bold">{stats?.averageRating?.toFixed(1) || '0.0'}</p>
                                <p className="text-sm text-base-content/60">Avg Rating</p>
                            </div>
                        </div>
                        <div className="card bg-base-100 shadow-md">
                            <div className="card-body p-5">
                                <p className="text-2xl font-bold">{stats?.publishedCourses || 0}</p>
                                <p className="text-sm text-base-content/60">Published</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Recent Activity */}
                <div className="card bg-base-100 shadow-md">
                    <div className="card-body">
                        <h2 className="card-title mb-4">
                            {user?.role === 'student' ? 'Continue Learning' : 'Recent Enrollments'}
                        </h2>

                        {user?.role === 'student' && stats?.recentActivity?.length > 0 ? (
                            <div className="space-y-4">
                                {stats.recentActivity.map((progress) => (
                                    <div key={progress._id} className="flex items-center gap-4 p-4 bg-base-200 rounded-xl">
                                        <img
                                            src={progress.course?.thumbnail || `https://placehold.co/80x45/6366f1/ffffff?text=Course`}
                                            alt={progress.course?.title}
                                            className="w-20 h-12 object-cover rounded-lg"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium truncate">{progress.course?.title}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className="progress-bar flex-1 max-w-xs">
                                                    <div className="progress-bar-fill" style={{ width: `${progress.overallProgress}%` }}></div>
                                                </div>
                                                <span className="text-sm text-base-content/60">{progress.overallProgress}%</span>
                                            </div>
                                        </div>
                                        <Link to={`/learn/${progress.course?._id}`} className="btn btn-primary btn-sm gap-2">
                                            <PlayCircleIcon className="h-4 w-4" />
                                            Continue
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        ) : user?.role === 'instructor' && stats?.recentEnrollments?.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Course</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.recentEnrollments.map((enrollment) => (
                                            <tr key={enrollment._id}>
                                                <td className="flex items-center gap-3">
                                                    <div className="avatar">
                                                        <div className="w-8 rounded-full">
                                                            <img src={enrollment.user?.avatar || `https://ui-avatars.com/api/?name=${enrollment.user?.name}`} alt={enrollment.user?.name} />
                                                        </div>
                                                    </div>
                                                    {enrollment.user?.name}
                                                </td>
                                                <td>{enrollment.course?.title}</td>
                                                <td>{new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-base-content/60">No recent activity</p>
                                <Link to="/courses" className="btn btn-primary mt-4">
                                    Explore Courses
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
