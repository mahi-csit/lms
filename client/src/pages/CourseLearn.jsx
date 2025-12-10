import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactPlayer from 'react-player';
import toast from 'react-hot-toast';
import { courseAPI, progressAPI, certificateAPI } from '../services/api';
import {
    Bars3Icon,
    XMarkIcon,
    CheckCircleIcon,
    PlayCircleIcon,
    DocumentTextIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    TrophyIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';

export default function CourseLearn() {
    const { courseId } = useParams();
    const queryClient = useQueryClient();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [currentModule, setCurrentModule] = useState(0);
    const [currentLesson, setCurrentLesson] = useState(0);

    const { data: courseData, isLoading: courseLoading } = useQuery({
        queryKey: ['course', courseId],
        queryFn: () => courseAPI.getById(courseId)
    });

    const { data: progressData, isLoading: progressLoading } = useQuery({
        queryKey: ['progress', courseId],
        queryFn: () => progressAPI.get(courseId)
    });

    const course = courseData?.data;
    const progress = progressData?.data;

    const completeMutation = useMutation({
        mutationFn: ({ moduleIndex, lessonIndex }) => progressAPI.completeLesson(courseId, moduleIndex, lessonIndex),
        onSuccess: () => {
            queryClient.invalidateQueries(['progress', courseId]);
            toast.success('Lesson completed!');
        }
    });

    const certificateMutation = useMutation({
        mutationFn: () => certificateAPI.generate(courseId),
        onSuccess: () => {
            toast.success('Certificate generated!');
        },
        onError: (error) => toast.error(error.message)
    });

    useEffect(() => {
        if (progress) {
            setCurrentModule(progress.lastAccessedModule || 0);
            setCurrentLesson(progress.lastAccessedLesson || 0);
        }
    }, [progress]);

    if (courseLoading || progressLoading) {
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
                    <Link to="/dashboard/my-courses" className="btn btn-primary">Back to My Courses</Link>
                </div>
            </div>
        );
    }

    const currentModuleData = course.modules?.[currentModule];
    const currentLessonData = currentModuleData?.lessons?.[currentLesson];

    const isLessonCompleted = (mIdx, lIdx) => {
        return progress?.completedLessons?.some(l => l.moduleIndex === mIdx && l.lessonIndex === lIdx);
    };

    const handleComplete = () => {
        if (!isLessonCompleted(currentModule, currentLesson)) {
            completeMutation.mutate({ moduleIndex: currentModule, lessonIndex: currentLesson });
        }
    };

    const goToNext = () => {
        if (currentLesson < currentModuleData.lessons.length - 1) {
            setCurrentLesson(currentLesson + 1);
        } else if (currentModule < course.modules.length - 1) {
            setCurrentModule(currentModule + 1);
            setCurrentLesson(0);
        }
    };

    const goToPrev = () => {
        if (currentLesson > 0) {
            setCurrentLesson(currentLesson - 1);
        } else if (currentModule > 0) {
            setCurrentModule(currentModule - 1);
            setCurrentLesson(course.modules[currentModule - 1].lessons.length - 1);
        }
    };

    return (
        <>
            <Helmet><title>{course.title} - Learn</title></Helmet>
            <div className="min-h-screen bg-base-200 flex">
                {/* Sidebar */}
                <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-80 bg-base-100 border-r border-base-300 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0'}`}>
                    <div className="h-full overflow-y-auto">
                        <div className="p-4 border-b border-base-300">
                            <Link to="/dashboard/my-courses" className="btn btn-ghost btn-sm gap-2 mb-2">
                                <ChevronLeftIcon className="h-4 w-4" /> Back
                            </Link>
                            <h2 className="font-bold text-lg line-clamp-2">{course.title}</h2>
                            <div className="mt-2">
                                <div className="flex justify-between text-sm mb-1">
                                    <span>Progress</span>
                                    <span>{progress?.overallProgress || 0}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-bar-fill" style={{ width: `${progress?.overallProgress || 0}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <nav className="p-4 space-y-2">
                            {course.modules?.map((module, mIdx) => (
                                <div key={mIdx} className="collapse collapse-arrow bg-base-200 rounded-lg">
                                    <input type="checkbox" defaultChecked={mIdx === currentModule} />
                                    <div className="collapse-title font-medium text-sm">{module.title}</div>
                                    <div className="collapse-content">
                                        <div className="space-y-1">
                                            {module.lessons?.map((lesson, lIdx) => (
                                                <button
                                                    key={lIdx}
                                                    onClick={() => { setCurrentModule(mIdx); setCurrentLesson(lIdx); }}
                                                    className={`flex items-center gap-2 w-full p-2 rounded-lg text-left text-sm transition-colors ${currentModule === mIdx && currentLesson === lIdx ? 'bg-primary text-primary-content' : 'hover:bg-base-300'}`}
                                                >
                                                    {isLessonCompleted(mIdx, lIdx) ? (
                                                        <CheckCircleSolid className="h-5 w-5 text-success flex-shrink-0" />
                                                    ) : (
                                                        <PlayCircleIcon className="h-5 w-5 flex-shrink-0" />
                                                    )}
                                                    <span className="truncate">{lesson.title}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </nav>

                        {progress?.overallProgress >= 100 && !progress?.certificateIssued && (
                            <div className="p-4 border-t border-base-300">
                                <button onClick={() => certificateMutation.mutate()} className="btn btn-success w-full gap-2" disabled={certificateMutation.isPending}>
                                    <TrophyIcon className="h-5 w-5" />
                                    Get Certificate
                                </button>
                            </div>
                        )}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 flex flex-col min-h-screen">
                    <header className="bg-base-100 border-b border-base-300 p-4 flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="btn btn-ghost btn-circle lg:hidden">
                            {sidebarOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
                        </button>
                        <div className="flex-1">
                            <h1 className="font-semibold truncate">{currentLessonData?.title}</h1>
                            <p className="text-sm text-base-content/60">{currentModuleData?.title}</p>
                        </div>
                    </header>

                    <div className="flex-1 p-4 lg:p-8 overflow-auto">
                        {currentLessonData?.type === 'video' && currentLessonData?.content?.videoUrl && (
                            <div className="aspect-video bg-black rounded-xl overflow-hidden mb-6">
                                <ReactPlayer
                                    url={currentLessonData.content.videoUrl}
                                    width="100%"
                                    height="100%"
                                    controls
                                    onEnded={handleComplete}
                                />
                            </div>
                        )}

                        {currentLessonData?.type === 'text' && (
                            <div className="prose max-w-none bg-base-100 rounded-xl p-6 mb-6">
                                <div dangerouslySetInnerHTML={{ __html: currentLessonData.content?.text || 'No content available.' }} />
                            </div>
                        )}

                        {currentLessonData?.type === 'document' && currentLessonData?.content?.documentUrl && (
                            <div className="bg-base-100 rounded-xl p-6 mb-6 text-center">
                                <DocumentTextIcon className="h-16 w-16 mx-auto text-primary mb-4" />
                                <h3 className="font-bold mb-2">{currentLessonData.content.documentName || 'Document'}</h3>
                                <a href={currentLessonData.content.documentUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                    Download Document
                                </a>
                            </div>
                        )}

                        <div className="flex justify-between items-center">
                            <button onClick={goToPrev} className="btn btn-ghost gap-2" disabled={currentModule === 0 && currentLesson === 0}>
                                <ChevronLeftIcon className="h-5 w-5" /> Previous
                            </button>
                            {!isLessonCompleted(currentModule, currentLesson) && (
                                <button onClick={handleComplete} className="btn btn-primary gap-2" disabled={completeMutation.isPending}>
                                    <CheckCircleIcon className="h-5 w-5" /> Mark Complete
                                </button>
                            )}
                            <button onClick={goToNext} className="btn btn-ghost gap-2" disabled={currentModule === course.modules.length - 1 && currentLesson === currentModuleData.lessons.length - 1}>
                                Next <ChevronRightIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
