import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { certificateAPI } from '../services/api';
import { CheckBadgeIcon, XCircleIcon } from '@heroicons/react/24/solid';

export default function VerifyCertificate() {
    const { certificateNumber } = useParams();

    const { data, isLoading, error } = useQuery({
        queryKey: ['verify-certificate', certificateNumber],
        queryFn: () => certificateAPI.verify(certificateNumber)
    });

    const cert = data?.data;

    return (
        <>
            <Helmet><title>Verify Certificate - LearnHub</title></Helmet>
            <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
                <div className="max-w-md w-full">
                    {isLoading ? (
                        <div className="text-center"><span className="loading loading-spinner loading-lg"></span></div>
                    ) : cert?.isValid ? (
                        <div className="card bg-base-100 shadow-xl border border-success/50">
                            <div className="card-body text-center">
                                <CheckBadgeIcon className="h-20 w-20 text-success mx-auto mb-4" />
                                <h1 className="text-2xl font-bold text-success mb-2">Certificate Verified</h1>
                                <div className="divider"></div>
                                <div className="space-y-3 text-left">
                                    <p><span className="font-medium">Holder:</span> {cert.holderName}</p>
                                    <p><span className="font-medium">Course:</span> {cert.courseName}</p>
                                    <p><span className="font-medium">Instructor:</span> {cert.instructorName}</p>
                                    <p><span className="font-medium">Issue Date:</span> {new Date(cert.issueDate).toLocaleDateString()}</p>
                                    <p><span className="font-medium">Certificate ID:</span> <span className="font-mono text-sm">{cert.certificateNumber}</span></p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="card bg-base-100 shadow-xl border border-error/50">
                            <div className="card-body text-center">
                                <XCircleIcon className="h-20 w-20 text-error mx-auto mb-4" />
                                <h1 className="text-2xl font-bold text-error">Certificate Not Found</h1>
                                <p className="text-base-content/60">The certificate number provided is invalid or does not exist.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
