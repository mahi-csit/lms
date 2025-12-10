import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { courseAPI } from '../../services/api';
import { PlusIcon, PencilIcon, ChartBarIcon, EyeIcon } from '@heroicons/react/24/outline';

export default function InstructorCourses() {
    const { data, isLoading } = useQuery({
        queryKey: ['instructor-courses'],
        queryFn: courseAPI.getMyCourses
    });

    const courses = data?.data || [];

    return (
        <>
            <Helmet><title>My Created Courses - LearnHub</title></Helmet>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">My Created Courses</h1>
                    <Link to="/instructor/courses/new" className="btn btn-primary gap-2">
                        <PlusIcon className="h-5 w-5" /> Create Course
                    </Link>
                </div>

                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-base-200 rounded-xl animate-pulse"></div>)}
                    </div>
                ) : courses.length > 0 ? (
                    <div className="space-y-4">
                        {courses.map((course) => (
                            <div key={course._id} className="card card-side bg-base-100 shadow-md">
                                <figure className="w-48 flex-shrink-0">
                                    <img src={course.thumbnail || `https://placehold.co/200x112/6366f1/ffffff?text=Course`} alt={course.title} className="h-full w-full object-cover" />
                                </figure>
                                <div className="card-body p-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="card-title text-lg">{course.title}</h3>
                                            <div className="flex gap-2 mt-1">
                                                <span className={`badge ${course.isPublished ? 'badge-success' : 'badge-warning'}`}>
                                                    {course.isPublished ? 'Published' : 'Draft'}
                                                </span>
                                                {course.isPublished && !course.isApproved && (
                                                    <span className="badge badge-info">Pending Approval</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Link to={`/courses/${course.slug}`} className="btn btn-ghost btn-sm"><EyeIcon className="h-5 w-5" /></Link>
                                            <Link to={`/instructor/courses/${course._id}/edit`} className="btn btn-ghost btn-sm"><PencilIcon className="h-5 w-5" /></Link>
                                            <Link to={`/instructor/courses/${course._id}/analytics`} className="btn btn-ghost btn-sm"><ChartBarIcon className="h-5 w-5" /></Link>
                                        </div>
                                    </div>
                                    <div className="flex gap-6 text-sm text-base-content/60 mt-2">
                                        <span>{course.enrollmentCount || 0} students</span>
                                        <span>{course.totalLessons || 0} lessons</span>
                                        <span>⭐ {course.averageRating?.toFixed(1) || '0.0'}</span>
                                        <span>${course.price || 'Free'}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">📝</div>
                        <h3 className="text-xl font-semibold mb-2">No courses created yet</h3>
                        <p className="text-base-content/60 mb-4">Start sharing your knowledge with the world</p>
                        <Link to="/instructor/courses/new" className="btn btn-primary">Create Your First Course</Link>
                    </div>
                )}
            </div>
        </>
    );
}
