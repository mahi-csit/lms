import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { enrollmentAPI } from '../../services/api';

export default function MyCourses() {
    const { data, isLoading } = useQuery({
        queryKey: ['my-enrollments'],
        queryFn: enrollmentAPI.getMyEnrollments
    });

    const enrollments = data?.data || [];

    return (
        <>
            <Helmet>
                <title>My Courses - LearnHub</title>
            </Helmet>

            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">My Courses</h1>
                    <Link to="/courses" className="btn btn-primary btn-sm">
                        Browse More
                    </Link>
                </div>

                {isLoading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="card bg-base-100 animate-pulse">
                                <div className="h-40 bg-base-300 rounded-t-2xl"></div>
                                <div className="card-body space-y-3">
                                    <div className="h-4 bg-base-300 rounded w-3/4"></div>
                                    <div className="h-3 bg-base-300 rounded w-1/2"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : enrollments.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {enrollments.map((enrollment) => (
                            <Link
                                key={enrollment._id}
                                to={`/learn/${enrollment.course._id}`}
                                className="card bg-base-100 shadow-md hover:shadow-xl transition-all group"
                            >
                                <figure className="relative h-40">
                                    <img
                                        src={enrollment.course.thumbnail || `https://placehold.co/400x225/6366f1/ffffff?text=Course`}
                                        alt={enrollment.course.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    {enrollment.isCompleted && (
                                        <div className="absolute top-3 right-3 badge badge-success">Completed</div>
                                    )}
                                </figure>
                                <div className="card-body p-4">
                                    <h3 className="card-title text-base line-clamp-2 group-hover:text-primary transition-colors">
                                        {enrollment.course.title}
                                    </h3>
                                    <p className="text-sm text-base-content/60">
                                        {enrollment.course.instructor?.name || 'Instructor'}
                                    </p>
                                    <div className="mt-2">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span>Progress</span>
                                            <span className="font-medium">{enrollment.progress || 0}%</span>
                                        </div>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-bar-fill"
                                                style={{ width: `${enrollment.progress || 0}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">📚</div>
                        <h3 className="text-xl font-semibold mb-2">No courses yet</h3>
                        <p className="text-base-content/60 mb-4">
                            Start your learning journey by enrolling in a course
                        </p>
                        <Link to="/courses" className="btn btn-primary">
                            Browse Courses
                        </Link>
                    </div>
                )}
            </div>
        </>
    );
}
