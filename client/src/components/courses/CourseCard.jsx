import { Link } from 'react-router-dom';
import { StarIcon, ClockIcon, UserIcon } from '@heroicons/react/24/solid';
import { BookOpenIcon } from '@heroicons/react/24/outline';

export default function CourseCard({ course }) {
    return (
        <Link
            to={`/courses/${course.slug}`}
            className="card bg-base-100 shadow-md hover:shadow-xl transition-all duration-300 card-hover overflow-hidden group"
        >
            <figure className="relative h-40 overflow-hidden">
                <img
                    src={course.thumbnail || `https://placehold.co/400x225/6366f1/ffffff?text=${encodeURIComponent(course.title)}`}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {course.isFree ? (
                    <div className="absolute top-3 right-3 badge badge-success">Free</div>
                ) : (
                    <div className="absolute top-3 right-3 badge badge-primary">${course.price}</div>
                )}
                <div className="absolute bottom-3 left-3 badge badge-neutral/80 backdrop-blur-sm">
                    {course.level?.replace('-', ' ')}
                </div>
            </figure>
            <div className="card-body p-4">
                <h3 className="card-title text-base line-clamp-2 group-hover:text-primary transition-colors">
                    {course.title}
                </h3>
                <div className="flex items-center gap-2 text-sm text-base-content/60">
                    <UserIcon className="h-4 w-4" />
                    <span>{course.instructor?.name || 'Instructor'}</span>
                </div>
                <div className="flex items-center gap-4 mt-2 text-sm">
                    <div className="flex items-center gap-1">
                        <StarIcon className="h-4 w-4 text-warning" />
                        <span className="font-medium">{course.averageRating?.toFixed(1) || '0.0'}</span>
                        <span className="text-base-content/50">({course.ratings?.length || 0})</span>
                    </div>
                    <div className="flex items-center gap-1 text-base-content/60">
                        <BookOpenIcon className="h-4 w-4" />
                        <span>{course.totalLessons || 0} lessons</span>
                    </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-base-content/50 mt-1">
                    <ClockIcon className="h-3 w-3" />
                    <span>{course.totalDuration ? `${Math.round(course.totalDuration / 60)}h` : 'N/A'}</span>
                    <span>•</span>
                    <span>{course.enrollmentCount || 0} students</span>
                </div>
            </div>
        </Link>
    );
}
