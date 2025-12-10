import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { adminAPI } from '../../services/api';

export default function AdminDashboard() {
    const { data, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: adminAPI.getStats });
    const stats = data?.data?.overview;

    return (
        <>
            <Helmet><title>Admin Dashboard - LearnHub</title></Helmet>
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>

                {isLoading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-base-200 rounded-xl animate-pulse"></div>)}</div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="card bg-base-100 shadow-md"><div className="card-body"><p className="text-3xl font-bold">{stats?.totalUsers || 0}</p><p className="text-sm text-base-content/60">Total Users</p></div></div>
                        <div className="card bg-base-100 shadow-md"><div className="card-body"><p className="text-3xl font-bold">{stats?.totalCourses || 0}</p><p className="text-sm text-base-content/60">Total Courses</p></div></div>
                        <div className="card bg-base-100 shadow-md"><div className="card-body"><p className="text-3xl font-bold">{stats?.totalEnrollments || 0}</p><p className="text-sm text-base-content/60">Enrollments</p></div></div>
                        <div className="card bg-base-100 shadow-md"><div className="card-body"><p className="text-3xl font-bold">${stats?.totalRevenue?.toFixed(2) || '0.00'}</p><p className="text-sm text-base-content/60">Revenue</p></div></div>
                        <div className="card bg-base-100 shadow-md col-span-2"><div className="card-body"><p className="text-3xl font-bold text-warning">{stats?.pendingApproval || 0}</p><p className="text-sm text-base-content/60">Courses Pending Approval</p></div></div>
                    </div>
                )}
            </div>
        </>
    );
}
