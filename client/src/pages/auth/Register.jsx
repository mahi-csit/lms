import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { useAuthStore } from '../../store';
import { EyeIcon, EyeSlashIcon, AcademicCapIcon } from '@heroicons/react/24/outline';

export default function Register() {
    const { setAuth } = useAuthStore();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, formState: { errors }, watch } = useForm();

    const registerMutation = useMutation({
        mutationFn: authAPI.register,
        onSuccess: (data) => {
            setAuth(data.user, data.token);
            toast.success('Account created successfully!');
            navigate('/dashboard');
        },
        onError: (error) => {
            toast.error(error.message || 'Registration failed');
        }
    });

    const onSubmit = (data) => {
        registerMutation.mutate(data);
    };

    return (
        <>
            <Helmet>
                <title>Create Account - LearnHub</title>
            </Helmet>

            <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
                <div className="max-w-md w-full">
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-flex items-center gap-2 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                                <AcademicCapIcon className="h-7 w-7 text-white" />
                            </div>
                        </Link>
                        <h1 className="text-3xl font-bold mb-2">Create your account</h1>
                        <p className="text-base-content/60">Start your learning journey today</p>
                    </div>

                    <div className="card bg-base-100 shadow-xl border border-base-300">
                        <div className="card-body">
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium">Full Name</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="John Doe"
                                        className={`input input-bordered w-full ${errors.name ? 'input-error' : ''}`}
                                        {...register('name', {
                                            required: 'Name is required',
                                            minLength: { value: 2, message: 'Name must be at least 2 characters' }
                                        })}
                                    />
                                    {errors.name && (
                                        <label className="label">
                                            <span className="label-text-alt text-error">{errors.name.message}</span>
                                        </label>
                                    )}
                                </div>

                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium">Email</span>
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="you@example.com"
                                        className={`input input-bordered w-full ${errors.email ? 'input-error' : ''}`}
                                        {...register('email', {
                                            required: 'Email is required',
                                            pattern: {
                                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                                message: 'Invalid email address'
                                            }
                                        })}
                                    />
                                    {errors.email && (
                                        <label className="label">
                                            <span className="label-text-alt text-error">{errors.email.message}</span>
                                        </label>
                                    )}
                                </div>

                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium">Password</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            className={`input input-bordered w-full pr-12 ${errors.password ? 'input-error' : ''}`}
                                            {...register('password', {
                                                required: 'Password is required',
                                                minLength: { value: 6, message: 'Password must be at least 6 characters' }
                                            })}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-ghost btn-sm btn-circle"
                                        >
                                            {showPassword ? (
                                                <EyeSlashIcon className="h-5 w-5" />
                                            ) : (
                                                <EyeIcon className="h-5 w-5" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <label className="label">
                                            <span className="label-text-alt text-error">{errors.password.message}</span>
                                        </label>
                                    )}
                                </div>

                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium">I want to</span>
                                    </label>
                                    <select
                                        className="select select-bordered w-full"
                                        {...register('role')}
                                    >
                                        <option value="student">Learn (Student)</option>
                                        <option value="instructor">Teach (Instructor)</option>
                                    </select>
                                </div>

                                <div className="form-control">
                                    <label className="label cursor-pointer justify-start gap-3">
                                        <input
                                            type="checkbox"
                                            className="checkbox checkbox-primary checkbox-sm"
                                            {...register('terms', { required: 'You must accept the terms' })}
                                        />
                                        <span className="label-text text-sm">
                                            I agree to the{' '}
                                            <a href="#" className="link link-primary">Terms of Service</a>
                                            {' '}and{' '}
                                            <a href="#" className="link link-primary">Privacy Policy</a>
                                        </span>
                                    </label>
                                    {errors.terms && (
                                        <label className="label">
                                            <span className="label-text-alt text-error">{errors.terms.message}</span>
                                        </label>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary w-full"
                                    disabled={registerMutation.isPending}
                                >
                                    {registerMutation.isPending ? (
                                        <span className="loading loading-spinner"></span>
                                    ) : (
                                        'Create Account'
                                    )}
                                </button>
                            </form>

                            <div className="divider">OR</div>

                            <p className="text-center text-sm">
                                Already have an account?{' '}
                                <Link to="/login" className="link link-primary font-medium">
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
