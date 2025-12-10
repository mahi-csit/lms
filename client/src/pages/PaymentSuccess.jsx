import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { paymentAPI } from '../services/api';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

export default function PaymentSuccess() {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id');

    const { data, isLoading } = useQuery({
        queryKey: ['payment-verify', sessionId],
        queryFn: () => paymentAPI.verifyPayment(sessionId),
        enabled: !!sessionId
    });

    return (
        <>
            <Helmet><title>Payment Successful - LearnHub</title></Helmet>
            <div className="min-h-[70vh] flex items-center justify-center">
                <div className="text-center max-w-md mx-auto p-8">
                    {isLoading ? (
                        <span className="loading loading-spinner loading-lg"></span>
                    ) : data?.success ? (
                        <>
                            <CheckCircleIcon className="h-20 w-20 text-success mx-auto mb-6" />
                            <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
                            <p className="text-base-content/60 mb-6">You've been enrolled in the course. Start learning now!</p>
                            <Link to={`/learn/${data.data?.enrollment?.course?._id}`} className="btn btn-primary btn-lg">Start Learning</Link>
                        </>
                    ) : (
                        <>
                            <h1 className="text-2xl font-bold mb-4">Payment Verification</h1>
                            <p className="text-base-content/60 mb-6">Please wait while we verify your payment...</p>
                            <Link to="/dashboard/my-courses" className="btn btn-primary">Go to My Courses</Link>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
