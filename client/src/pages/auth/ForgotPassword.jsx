import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { AcademicCapIcon } from '@heroicons/react/24/outline';

export default function ForgotPassword() {
    const { register, handleSubmit, formState: { errors } } = useForm();

    const mutation = useMutation({
        mutationFn: authAPI.forgotPassword,
        onSuccess: () => {
            toast.success('Password reset email sent! Check your inbox.');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to send reset email');
        }
    });

    const onSubmit = (data) => {
        mutation.mutate(data.email);
    };

    return (
        <>
            <Helmet>
                <title>Forgot Password - LearnHub</title>
            </Helmet>

            <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
                <div className="max-w-md w-full">
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-flex items-center gap-2 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                                <AcademicCapIcon className="h-7 w-7 text-white" />
                            </div>
                        </Link>
                        <h1 className="text-3xl font-bold mb-2">Forgot password?</h1>
                        <p className="text-base-content/60">Enter your email and we'll send you a reset link</p>
                    </div>

                    <div className="card bg-base-100 shadow-xl border border-base-300">
                        <div className="card-body">
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

                                <button
                                    type="submit"
                                    className="btn btn-primary w-full"
                                    disabled={mutation.isPending}
                                >
                                    {mutation.isPending ? (
                                        <span className="loading loading-spinner"></span>
                                    ) : (
                                        'Send Reset Link'
                                    )}
                                </button>
                            </form>

                            <div className="text-center mt-4">
                                <Link to="/login" className="link link-primary">
                                    Back to login
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
