import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { courseAPI, enrollmentAPI, paymentAPI } from '../services/api';
import { useAuthStore } from '../store';
import {
    StarIcon,
    ClockIcon,
    PlayCircleIcon,
    DocumentTextIcon,
    AcademicCapIcon,
    UserIcon,
    GlobeAltIcon,
    CheckCircleIcon,
    LockClosedIcon
} from '@heroicons/react/24/solid';
import { BookOpenIcon, UsersIcon } from '@heroicons/react/24/outline';

export default function CourseDetails() {
    const { slug } = useParams();
    const { isAuthenticated, user } = useAuthStore();

    const { data: courseData, isLoading } = useQuery({
        queryKey: ['course', slug],
        queryFn: () => courseAPI.getBySlug(slug)
    });

    const course = courseData?.data;

    const enrollMutation = useMutation({
        mutationFn: () => enrollmentAPI.enrollFree(course._id),
        onSuccess: () => {
            toast.success('Successfully enrolled!');
            window.location.reload();
        },
        onError: (error) => {
            toast.error(error.message);
        }
    });

    const payMutation = useMutation({
        mutationFn: () => paymentAPI.createCheckoutSession(course._id),
        onSuccess: (data) => {
            window.location.href = data.data.url;
        },
        onError: (error) => {
            toast.error(error.message);
        }
    });

    const handleEnroll = () => {
        if (!isAuthenticated) {
            window.location.href = '/login';
            return;
        }
        if (course.isFree) {
            enrollMutation.mutate();
        } else {
            payMutation.mutate();
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Course not found</h1>
                    <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
                </div>
            </div>
        );
    }

    return (
        <>
            <Helmet>
                <title>{course.title} - LearnHub</title>
                <meta name="description" content={course.shortDescription || course.description} />
            </Helmet>

            {/* Hero Section */}
            <section className="bg-gradient-to-br from-base-200 to-base-300 py-12">
                <div className="container mx-auto px-4">
                    <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2">
                            <div className="badge badge-primary mb-4 capitalize">{course.category}</div>
                            <h1 className="text-3xl lg:text-4xl font-bold mb-4">{course.title}</h1>
                            <p className="text-lg text-base-content/70 mb-6">{course.shortDescription || course.description.substring(0, 200)}</p>

                            <div className="flex flex-wrap items-center gap-4 mb-6">
                                <div className="flex items-center gap-1">
                                    <StarIcon className="h-5 w-5 text-warning" />
                                    <span className="font-bold">{course.averageRating?.toFixed(1) || '0.0'}</span>
                                    <span className="text-base-content/60">({course.ratings?.length || 0} reviews)</span>
                                </div>
                                <div className="flex items-center gap-1 text-base-content/60">
                                    <UsersIcon className="h-5 w-5" />
                                    <span>{course.enrollmentCount || 0} students</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="avatar">
                                    <div className="w-12 rounded-full">
                                        <img src={course.instructor?.avatar || `https://ui-avatars.com/api/?name=${course.instructor?.name}`} alt={course.instructor?.name} />
                                    </div>
                                </div>
                                <div>
                                    <p className="font-medium">{course.instructor?.name}</p>
                                    <p className="text-sm text-base-content/60">Instructor</p>
                                </div>
                            </div>
                        </div>

                        {/* Enrollment Card */}
                        <div className="lg:col-span-1">
                            <div className="card bg-base-100 shadow-xl sticky top-24">
                                <figure>
                                    <img src={course.thumbnail || `https://placehold.co/400x225/6366f1/ffffff?text=${encodeURIComponent(course.title)}`} alt={course.title} className="w-full h-48 object-cover" />
                                </figure>
                                <div className="card-body">
                                    <div className="text-3xl font-bold mb-4">
                                        {course.isFree ? 'Free' : `$${course.price}`}
                                        {course.originalPrice > course.price && (
                                            <span className="text-lg text-base-content/50 line-through ml-2">${course.originalPrice}</span>
                                        )}
                                    </div>

                                    {course.isEnrolled ? (
                                        <Link to={`/learn/${course._id}`} className="btn btn-primary btn-lg">
                                            Continue Learning
                                        </Link>
                                    ) : (
                                        <button onClick={handleEnroll} className="btn btn-primary btn-lg" disabled={enrollMutation.isPending || payMutation.isPending}>
                                            {enrollMutation.isPending || payMutation.isPending ? (
                                                <span className="loading loading-spinner"></span>
                                            ) : course.isFree ? 'Enroll Now - Free' : 'Buy Now'}
                                        </button>
                                    )}

                                    <div className="divider"></div>

                                    <div className="space-y-3 text-sm">
                                        <div className="flex items-center gap-3">
                                            <PlayCircleIcon className="h-5 w-5 text-primary" />
                                            <span>{course.totalLessons || 0} lessons</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <ClockIcon className="h-5 w-5 text-primary" />
                                            <span>{course.totalDuration ? `${Math.round(course.totalDuration / 60)} hours` : 'N/A'}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <AcademicCapIcon className="h-5 w-5 text-primary" />
                                            <span className="capitalize">{course.level?.replace('-', ' ')}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <GlobeAltIcon className="h-5 w-5 text-primary" />
                                            <span>{course.language || 'English'}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <DocumentTextIcon className="h-5 w-5 text-primary" />
                                            <span>Certificate of completion</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Course Content */}
            <section className="py-12">
                <div className="container mx-auto px-4">
                    <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            {/* What you'll learn */}
                            {course.whatYouWillLearn?.length > 0 && (
                                <div className="bg-base-100 rounded-2xl border border-base-300 p-6">
                                    <h2 className="text-xl font-bold mb-4">What you'll learn</h2>
                                    <div className="grid md:grid-cols-2 gap-3">
                                        {course.whatYouWillLearn.map((item, idx) => (
                                            <div key={idx} className="flex items-start gap-3">
                                                <CheckCircleIcon className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                                                <span>{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Course content */}
                            <div className="bg-base-100 rounded-2xl border border-base-300 p-6">
                                <h2 className="text-xl font-bold mb-4">Course Content</h2>
                                <p className="text-base-content/60 mb-4">
                                    {course.modules?.length || 0} modules • {course.totalLessons || 0} lessons
                                </p>
                                <div className="space-y-2">
                                    {course.modules?.map((module, mIdx) => (
                                        <div key={mIdx} className="collapse collapse-arrow bg-base-200 rounded-lg">
                                            <input type="checkbox" />
                                            <div className="collapse-title font-medium">
                                                {module.title}
                                                <span className="text-sm text-base-content/60 ml-2">
                                                    ({module.lessons?.length || 0} lessons)
                                                </span>
                                            </div>
                                            <div className="collapse-content">
                                                <div className="space-y-2 pt-2">
                                                    {module.lessons?.map((lesson, lIdx) => (
                                                        <div key={lIdx} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-base-100">
                                                            {lesson.isFree || course.isEnrolled ? (
                                                                <PlayCircleIcon className="h-5 w-5 text-primary" />
                                                            ) : (
                                                                <LockClosedIcon className="h-5 w-5 text-base-content/40" />
                                                            )}
                                                            <span className="flex-1">{lesson.title}</span>
                                                            {lesson.isFree && <span className="badge badge-success badge-sm">Free</span>}
                                                            <span className="text-sm text-base-content/60">{lesson.duration || 0} min</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Description */}
                            <div className="bg-base-100 rounded-2xl border border-base-300 p-6">
                                <h2 className="text-xl font-bold mb-4">Description</h2>
                                <div className="prose max-w-none">
                                    <p>{course.description}</p>
                                </div>
                            </div>

                            {/* Requirements */}
                            {course.requirements?.length > 0 && (
                                <div className="bg-base-100 rounded-2xl border border-base-300 p-6">
                                    <h2 className="text-xl font-bold mb-4">Requirements</h2>
                                    <ul className="space-y-2">
                                        {course.requirements.map((req, idx) => (
                                            <li key={idx} className="flex items-start gap-3">
                                                <span className="text-primary">•</span>
                                                <span>{req}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
