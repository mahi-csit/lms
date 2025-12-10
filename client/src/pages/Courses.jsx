import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { courseAPI } from '../services/api';
import CourseCard from '../components/courses/CourseCard';
import {
    FunnelIcon,
    MagnifyingGlassIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';

export default function Courses() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const filters = {
        search: searchParams.get('search') || '',
        category: searchParams.get('category') || '',
        level: searchParams.get('level') || '',
        price: searchParams.get('price') || '',
        sort: searchParams.get('sort') || 'newest',
        page: parseInt(searchParams.get('page') || '1'),
    };

    const { data, isLoading } = useQuery({
        queryKey: ['courses', filters],
        queryFn: () => courseAPI.getAll(filters)
    });

    const updateFilter = (key, value) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }
        newParams.set('page', '1'); // Reset page on filter change
        setSearchParams(newParams);
    };

    const clearFilters = () => {
        setSearchParams({});
    };

    const categories = ['development', 'business', 'design', 'marketing', 'photography', 'music', 'health', 'other'];
    const levels = ['beginner', 'intermediate', 'advanced', 'all-levels'];
    const priceOptions = [
        { value: '', label: 'All' },
        { value: 'free', label: 'Free' },
        { value: 'paid', label: 'Paid' },
    ];
    const sortOptions = [
        { value: 'newest', label: 'Newest' },
        { value: 'popular', label: 'Most Popular' },
        { value: 'rating', label: 'Highest Rated' },
        { value: 'price-low', label: 'Price: Low to High' },
        { value: 'price-high', label: 'Price: High to Low' },
    ];

    const hasActiveFilters = filters.category || filters.level || filters.price;

    return (
        <>
            <Helmet>
                <title>Browse Courses - LearnHub</title>
                <meta name="description" content="Explore our collection of courses. Learn new skills from expert instructors." />
            </Helmet>

            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Explore Courses</h1>
                    <p className="text-base-content/60">
                        {data?.pagination?.total || 0} courses available
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Filters Sidebar */}
                    <aside className={`lg:w-64 flex-shrink-0 ${mobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
                        <div className="bg-base-100 rounded-2xl border border-base-300 p-6 sticky top-24">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="font-semibold flex items-center gap-2">
                                    <FunnelIcon className="h-5 w-5" />
                                    Filters
                                </h2>
                                {hasActiveFilters && (
                                    <button onClick={clearFilters} className="text-sm text-primary hover:underline">
                                        Clear all
                                    </button>
                                )}
                            </div>

                            {/* Category */}
                            <div className="mb-6">
                                <h3 className="text-sm font-medium mb-3">Category</h3>
                                <div className="space-y-2">
                                    {categories.map((cat) => (
                                        <label key={cat} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="category"
                                                className="radio radio-primary radio-sm"
                                                checked={filters.category === cat}
                                                onChange={() => updateFilter('category', cat)}
                                            />
                                            <span className="text-sm capitalize">{cat}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Level */}
                            <div className="mb-6">
                                <h3 className="text-sm font-medium mb-3">Level</h3>
                                <div className="space-y-2">
                                    {levels.map((level) => (
                                        <label key={level} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="level"
                                                className="radio radio-primary radio-sm"
                                                checked={filters.level === level}
                                                onChange={() => updateFilter('level', level)}
                                            />
                                            <span className="text-sm capitalize">{level.replace('-', ' ')}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Price */}
                            <div className="mb-6">
                                <h3 className="text-sm font-medium mb-3">Price</h3>
                                <div className="space-y-2">
                                    {priceOptions.map((option) => (
                                        <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="price"
                                                className="radio radio-primary radio-sm"
                                                checked={filters.price === option.value}
                                                onChange={() => updateFilter('price', option.value)}
                                            />
                                            <span className="text-sm">{option.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Search and Sort Bar */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-6">
                            <div className="relative flex-1">
                                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-base-content/40" />
                                <input
                                    type="text"
                                    placeholder="Search courses..."
                                    className="input input-bordered w-full pl-10"
                                    defaultValue={filters.search}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            updateFilter('search', e.target.value);
                                        }
                                    }}
                                />
                            </div>
                            <select
                                className="select select-bordered w-full sm:w-48"
                                value={filters.sort}
                                onChange={(e) => updateFilter('sort', e.target.value)}
                            >
                                {sortOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <button
                                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                                className="btn btn-outline lg:hidden gap-2"
                            >
                                <FunnelIcon className="h-5 w-5" />
                                Filters
                            </button>
                        </div>

                        {/* Active Filters */}
                        {hasActiveFilters && (
                            <div className="flex flex-wrap gap-2 mb-6">
                                {filters.category && (
                                    <span className="badge badge-lg gap-2">
                                        {filters.category}
                                        <button onClick={() => updateFilter('category', '')}>
                                            <XMarkIcon className="h-4 w-4" />
                                        </button>
                                    </span>
                                )}
                                {filters.level && (
                                    <span className="badge badge-lg gap-2">
                                        {filters.level}
                                        <button onClick={() => updateFilter('level', '')}>
                                            <XMarkIcon className="h-4 w-4" />
                                        </button>
                                    </span>
                                )}
                                {filters.price && (
                                    <span className="badge badge-lg gap-2">
                                        {filters.price}
                                        <button onClick={() => updateFilter('price', '')}>
                                            <XMarkIcon className="h-4 w-4" />
                                        </button>
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Courses Grid */}
                        {isLoading ? (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="card bg-base-100 animate-pulse">
                                        <div className="h-40 bg-base-300 rounded-t-2xl"></div>
                                        <div className="card-body space-y-3">
                                            <div className="h-4 bg-base-300 rounded w-3/4"></div>
                                            <div className="h-3 bg-base-300 rounded w-1/2"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : data?.data?.length > 0 ? (
                            <>
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {data.data.map((course) => (
                                        <CourseCard key={course._id} course={course} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {data.pagination?.pages > 1 && (
                                    <div className="flex justify-center mt-8">
                                        <div className="join">
                                            {[...Array(data.pagination.pages)].map((_, i) => (
                                                <button
                                                    key={i}
                                                    className={`join-item btn ${filters.page === i + 1 ? 'btn-active' : ''}`}
                                                    onClick={() => updateFilter('page', String(i + 1))}
                                                >
                                                    {i + 1}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-20">
                                <div className="text-6xl mb-4">📚</div>
                                <h3 className="text-xl font-semibold mb-2">No courses found</h3>
                                <p className="text-base-content/60 mb-4">Try adjusting your filters or search terms</p>
                                <button onClick={clearFilters} className="btn btn-primary">
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
