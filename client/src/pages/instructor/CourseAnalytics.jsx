import { Helmet } from 'react-helmet-async';

export default function CourseAnalytics() {
    return (
        <>
            <Helmet><title>Course Analytics - LearnHub</title></Helmet>
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold mb-4">Course Analytics</h1>
                <p className="text-base-content/60">View enrollments, completion rates, and revenue.</p>
            </div>
        </>
    );
}
