import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { courseAPI } from '../services/api';
import CourseCard from '../components/courses/CourseCard';
import {
    AcademicCapIcon,
    PlayCircleIcon,
    UserGroupIcon,
    TrophyIcon,
    ChevronRightIcon,
    SparklesIcon
} from '@heroicons/react/24/outline';

export default function Home() {
    const { data: featuredCourses, isLoading } = useQuery({
        queryKey: ['featured-courses'],
        queryFn: courseAPI.getFeatured
    });

    const stats = [
        { label: 'Active Students', value: '50,000+', icon: UserGroupIcon },
        { label: 'Expert Instructors', value: '500+', icon: AcademicCapIcon },
        { label: 'Courses Available', value: '1,000+', icon: PlayCircleIcon },
        { label: 'Success Stories', value: '10,000+', icon: TrophyIcon },
    ];

    const categories = [
        { name: 'Development', icon: '💻', count: 324 },
        { name: 'Business', icon: '📊', count: 256 },
        { name: 'Design', icon: '🎨', count: 198 },
        { name: 'Marketing', icon: '📣', count: 167 },
        { name: 'Photography', icon: '📷', count: 89 },
        { name: 'Music', icon: '🎵', count: 76 },
    ];

    return (
        <>
            <Helmet>
                <title>LearnHub - Online Learning Platform</title>
                <meta name="description" content="Access world-class courses from expert instructors. Learn at your own pace with LearnHub." />
            </Helmet>

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-base-100 to-secondary/5">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                <div className="container mx-auto px-4 py-20 lg:py-32">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                                <SparklesIcon className="h-4 w-4" />
                                New courses added weekly
                            </div>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                                Learn Without{' '}
                                <span className="gradient-text">Limits</span>
                            </h1>
                            <p className="text-lg text-base-content/70 mb-8 max-w-xl mx-auto lg:mx-0">
                                Start, switch, or advance your career with thousands of courses from expert instructors.
                                Join millions of learners worldwide.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                                <Link to="/courses" className="btn btn-primary btn-lg gap-2">
                                    Explore Courses
                                    <ChevronRightIcon className="h-5 w-5" />
                                </Link>
                                <Link to="/register" className="btn btn-outline btn-lg">
                                    Start Teaching
                                </Link>
                            </div>
                        </div>
                        <div className="relative hidden lg:block">
                            <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl animate-float">
                                <img
                                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop"
                                    alt="Students learning"
                                    className="w-full h-auto"
                                />
                            </div>
                            <div className="absolute -top-4 -right-4 w-72 h-72 bg-primary/20 rounded-full blur-3xl"></div>
                            <div className="absolute -bottom-4 -left-4 w-72 h-72 bg-secondary/20 rounded-full blur-3xl"></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-base-200">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat) => (
                            <div key={stat.label} className="text-center">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-4">
                                    <stat.icon className="h-8 w-8" />
                                </div>
                                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                                <div className="text-base-content/60">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">Explore Categories</h2>
                        <p className="text-base-content/60 max-w-2xl mx-auto">
                            Choose from hundreds of courses in various categories
                        </p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {categories.map((category) => (
                            <Link
                                key={category.name}
                                to={`/courses?category=${category.name.toLowerCase()}`}
                                className="group p-6 bg-base-100 rounded-2xl border border-base-300 hover:border-primary hover:shadow-lg transition-all duration-300 text-center"
                            >
                                <div className="text-4xl mb-3">{category.icon}</div>
                                <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                                    {category.name}
                                </h3>
                                <p className="text-sm text-base-content/60">{category.count} courses</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Courses Section */}
            <section className="py-20 bg-base-200">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
                        <div>
                            <h2 className="text-3xl font-bold mb-2">Featured Courses</h2>
                            <p className="text-base-content/60">Learn from the best courses handpicked by our team</p>
                        </div>
                        <Link to="/courses" className="btn btn-outline gap-2">
                            View All
                            <ChevronRightIcon className="h-4 w-4" />
                        </Link>
                    </div>

                    {isLoading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="card bg-base-100 animate-pulse">
                                    <div className="h-40 bg-base-300 rounded-t-2xl"></div>
                                    <div className="card-body space-y-3">
                                        <div className="h-4 bg-base-300 rounded w-3/4"></div>
                                        <div className="h-3 bg-base-300 rounded w-1/2"></div>
                                        <div className="h-3 bg-base-300 rounded w-1/4"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {featuredCourses?.data?.slice(0, 8).map((course) => (
                                <CourseCard key={course._id} course={course} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-secondary p-12 lg:p-20 text-center">
                        <div className="relative z-10">
                            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                                Ready to Start Learning?
                            </h2>
                            <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                                Join thousands of learners and start your journey today. Your first step towards a new career is just one click away.
                            </p>
                            <Link to="/register" className="btn btn-lg bg-white text-primary hover:bg-white/90">
                                Get Started for Free
                            </Link>
                        </div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
                    </div>
                </div>
            </section>
        </>
    );
}
