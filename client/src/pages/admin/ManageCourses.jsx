import { Helmet } from 'react-helmet-async';

export default function ManageCourses() {
    return (
        <>
            <Helmet><title>Manage Courses - LearnHub</title></Helmet>
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold mb-4">Course Management</h1>
                <p className="text-base-content/60">Approve, reject, and manage platform courses.</p>
            </div>
        </>
    );
}
