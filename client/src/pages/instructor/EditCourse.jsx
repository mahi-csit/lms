import { Helmet } from 'react-helmet-async';

export default function EditCourse() {
    return (
        <>
            <Helmet><title>Edit Course - LearnHub</title></Helmet>
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold mb-4">Course Editor</h1>
                <p className="text-base-content/60">Course editing with drag-and-drop modules and lessons builder.</p>
                <p className="text-sm text-base-content/40 mt-2">This is a placeholder - full implementation includes module/lesson CRUD, video upload, and publishing.</p>
            </div>
        </>
    );
}
