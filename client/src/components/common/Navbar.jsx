import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore, useThemeStore } from '../../store';
import {
    Bars3Icon,
    XMarkIcon,
    AcademicCapIcon,
    SunIcon,
    MoonIcon,
    MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

export default function Navbar() {
    const { isAuthenticated, user, logout } = useAuthStore();
    const { theme, toggleTheme } = useThemeStore();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const navLinks = [
        { name: 'Home', href: '/' },
        { name: 'Courses', href: '/courses' },
    ];

    return (
        <nav className="sticky top-0 z-50 bg-base-100/80 backdrop-blur-lg border-b border-base-300">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                            <AcademicCapIcon className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold gradient-text hidden sm:block">LearnHub</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.href}
                                to={link.href}
                                className={({ isActive }) =>
                                    `font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-base-content/70'
                                    }`
                                }
                            >
                                {link.name}
                            </NavLink>
                        ))}
                    </div>

                    {/* Search Bar */}
                    <div className="hidden md:flex flex-1 max-w-md mx-8">
                        <div className="relative w-full">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-base-content/40" />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                className="input input-bordered w-full pl-10 bg-base-200/50 focus:bg-base-100"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && e.target.value) {
                                        navigate(`/courses?search=${encodeURIComponent(e.target.value)}`);
                                    }
                                }}
                            />
                        </div>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-3">
                        {/* Theme toggle */}
                        <button
                            onClick={toggleTheme}
                            className="btn btn-ghost btn-circle"
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? (
                                <SunIcon className="h-5 w-5" />
                            ) : (
                                <MoonIcon className="h-5 w-5" />
                            )}
                        </button>

                        {/* Mobile search */}
                        <button
                            onClick={() => setSearchOpen(!searchOpen)}
                            className="btn btn-ghost btn-circle md:hidden"
                        >
                            <MagnifyingGlassIcon className="h-5 w-5" />
                        </button>

                        {isAuthenticated ? (
                            <div className="dropdown dropdown-end">
                                <label tabIndex={0} className="btn btn-ghost btn-circle avatar">
                                    <div className="w-10 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                                        <img
                                            src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=6366f1&color=fff`}
                                            alt={user?.name}
                                        />
                                    </div>
                                </label>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-52 border border-base-300 mt-2"
                                >
                                    <li className="menu-title">
                                        <span className="font-medium">{user?.name}</span>
                                        <span className="text-xs text-base-content/60 capitalize">{user?.role}</span>
                                    </li>
                                    <li><Link to="/dashboard">Dashboard</Link></li>
                                    <li><Link to="/dashboard/my-courses">My Courses</Link></li>
                                    <li><Link to="/dashboard/profile">Profile</Link></li>
                                    {(user?.role === 'instructor' || user?.role === 'admin') && (
                                        <>
                                            <li className="menu-title mt-2"><span>Instructor</span></li>
                                            <li><Link to="/instructor/courses">My Created Courses</Link></li>
                                            <li><Link to="/instructor/courses/new">Create Course</Link></li>
                                        </>
                                    )}
                                    {user?.role === 'admin' && (
                                        <>
                                            <li className="menu-title mt-2"><span>Admin</span></li>
                                            <li><Link to="/admin">Admin Dashboard</Link></li>
                                        </>
                                    )}
                                    <div className="divider my-1"></div>
                                    <li><button onClick={handleLogout} className="text-error">Logout</button></li>
                                </ul>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link to="/login" className="btn btn-ghost btn-sm">
                                    Login
                                </Link>
                                <Link to="/register" className="btn btn-primary btn-sm">
                                    Sign Up
                                </Link>
                            </div>
                        )}

                        {/* Mobile menu button */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="btn btn-ghost btn-circle md:hidden"
                        >
                            {mobileMenuOpen ? (
                                <XMarkIcon className="h-6 w-6" />
                            ) : (
                                <Bars3Icon className="h-6 w-6" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile search bar */}
                {searchOpen && (
                    <div className="md:hidden pb-4">
                        <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-base-content/40" />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                className="input input-bordered w-full pl-10"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && e.target.value) {
                                        navigate(`/courses?search=${encodeURIComponent(e.target.value)}`);
                                        setSearchOpen(false);
                                    }
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden pb-4 space-y-2">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.href}
                                to={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={({ isActive }) =>
                                    `block px-4 py-2 rounded-lg font-medium ${isActive ? 'bg-primary text-primary-content' : 'hover:bg-base-200'
                                    }`
                                }
                            >
                                {link.name}
                            </NavLink>
                        ))}
                    </div>
                )}
            </div>
        </nav>
    );
}
