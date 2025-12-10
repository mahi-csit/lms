import { Helmet } from 'react-helmet-async';

export default function ManageUsers() {
    return (
        <>
            <Helmet><title>Manage Users - LearnHub</title></Helmet>
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold mb-4">User Management</h1>
                <p className="text-base-content/60">View, edit, and manage platform users.</p>
            </div>
        </>
    );
}
