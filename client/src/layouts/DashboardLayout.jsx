import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuthStore, useThemeStore, useUIStore } from '../store';
import {
    Bars3Icon,
    XMarkIcon,
    HomeIcon,
    BookOpenIcon,
    AcademicCapIcon,
    UserCircleIcon,
    Cog6ToothIcon,
    ChartBarIcon,
    UsersIcon,
    PlusCircleIcon,
    SunIcon,
    MoonIcon,
    BellIcon,
    ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline';

export default function DashboardLayout() {
    const { user, logout } = useAuthStore();
    const { theme, toggleTheme } = useThemeStore();
    const { sidebarOpen, toggleSidebar } = useUIStore();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Navigation items based on role
    const getNavItems = () => {
        const baseItems = [
            { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
            { name: 'My Courses', href: '/dashboard/my-courses', icon: BookOpenIcon },
            { name: 'Certificates', href: '/dashboard/certificates', icon: AcademicCapIcon },
            { name: 'Profile', href: '/dashboard/profile', icon: UserCircleIcon },
        ];

        if (user?.role === 'instructor' || user?.role === 'admin') {
            baseItems.push(
                { name: '─────', href: '#', icon: null, divider: true },
                { name: 'My Created Courses', href: '/instructor/courses', icon: BookOpenIcon },
                { name: 'Create Course', href: '/instructor/courses/new', icon: PlusCircleIcon },
            );
        }

        if (user?.role === 'admin') {
            baseItems.push(
                { name: '─────', href: '#', icon: null, divider: true },
                { name: 'Admin Dashboard', href: '/admin', icon: ChartBarIcon },
                { name: 'Manage Users', href: '/admin/users', icon: UsersIcon },
                { name: 'Manage Courses', href: '/admin/courses', icon: Cog6ToothIcon },
            );
        }

        return baseItems;
    };

    const navItems = getNavItems();

    return (
        <div className="min-h-screen bg-base-200">
            {/* Mobile menu button */}
            <div className="lg:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="btn btn-circle btn-ghost bg-base-100 shadow-lg"
                >
                    {mobileMenuOpen ? (
                        <XMarkIcon className="h-6 w-6" />
                    ) : (
                        <Bars3Icon className="h-6 w-6" />
                    )}
                </button>
            </div>

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 z-40 h-screen transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:translate-x-0 ${sidebarOpen ? 'w-64' : 'w-20'}`}
            >
                <div className="h-full px-3 py-4 overflow-y-auto bg-base-100 border-r border-base-300">
                    {/* Logo */}
                    <div className="flex items-center justify-between mb-8 px-2">
                        <a href="/" className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                                <AcademicCapIcon className="h-6 w-6 text-white" />
                            </div>
                            {sidebarOpen && (
                                <span className="text-xl font-bold gradient-text">LearnHub</span>
                            )}
                        </a>
                        <button
                            onClick={toggleSidebar}
                            className="hidden lg:block btn btn-ghost btn-sm"
                        >
                            <Bars3Icon className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="space-y-1">
                        {navItems.map((item, idx) => (
                            item.divider ? (
                                <div key={idx} className="py-2">
                                    <hr className="border-base-300" />
                                </div>
                            ) : (
                                <NavLink
                                    key={item.href}
                                    to={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${isActive
                                            ? 'bg-primary text-primary-content'
                                            : 'hover:bg-base-200 text-base-content'
                                        }`
                                    }
                                >
                                    {item.icon && <item.icon className="h-5 w-5 flex-shrink-0" />}
                                    {sidebarOpen && <span className="truncate">{item.name}</span>}
                                </NavLink>
                            )
                        ))}
                    </nav>

                    {/* Bottom section */}
                    <div className="absolute bottom-4 left-3 right-3 space-y-2">
                        <button
                            onClick={toggleTheme}
                            className="flex items-center gap-3 w-full px-3 py-3 rounded-lg hover:bg-base-200 transition-all"
                        >
                            {theme === 'dark' ? (
                                <SunIcon className="h-5 w-5" />
                            ) : (
                                <MoonIcon className="h-5 w-5" />
                            )}
                            {sidebarOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
                        </button>
                        <button
                            onClick={logout}
                            className="flex items-center gap-3 w-full px-3 py-3 rounded-lg hover:bg-error hover:text-error-content transition-all"
                        >
                            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                            {sidebarOpen && <span>Logout</span>}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Main content */}
            <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
                {/* Top bar */}
                <header className="sticky top-0 z-20 bg-base-100/80 backdrop-blur-lg border-b border-base-300">
                    <div className="flex items-center justify-between px-4 lg:px-8 py-4">
                        <div className="flex items-center gap-4 ml-12 lg:ml-0">
                            <h1 className="text-xl font-semibold">
                                {navItems.find(item => item.href === location.pathname)?.name || 'Dashboard'}
                            </h1>
                        </div>
                        <div className="flex items-center gap-4">
                            <button className="btn btn-ghost btn-circle">
                                <BellIcon className="h-5 w-5" />
                            </button>
                            <div className="flex items-center gap-3">
                                <div className="avatar">
                                    <div className="w-10 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                                        <img
                                            src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=6366f1&color=fff`}
                                            alt={user?.name}
                                        />
                                    </div>
                                </div>
                                <div className="hidden sm:block">
                                    <p className="font-medium text-sm">{user?.name}</p>
                                    <p className="text-xs text-base-content/60 capitalize">{user?.role}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
