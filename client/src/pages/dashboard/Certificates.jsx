import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { certificateAPI } from '../../services/api';
import { DocumentArrowDownIcon, ShareIcon } from '@heroicons/react/24/outline';

export default function Certificates() {
    const { data, isLoading } = useQuery({
        queryKey: ['certificates'],
        queryFn: certificateAPI.getAll
    });

    const certificates = data?.data || [];

    return (
        <>
            <Helmet><title>My Certificates - LearnHub</title></Helmet>
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">My Certificates</h1>

                {isLoading ? (
                    <div className="grid md:grid-cols-2 gap-6">
                        {[...Array(2)].map((_, i) => (
                            <div key={i} className="card bg-base-100 animate-pulse h-48"></div>
                        ))}
                    </div>
                ) : certificates.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                        {certificates.map((cert) => (
                            <div key={cert._id} className="card bg-base-100 shadow-md border border-base-300">
                                <div className="card-body">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="font-bold text-lg mb-1">{cert.course?.title}</h3>
                                            <p className="text-sm text-base-content/60">Instructor: {cert.course?.instructor?.name}</p>
                                        </div>
                                        <div className="badge badge-success">Verified</div>
                                    </div>
                                    <div className="divider my-2"></div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-base-content/60">Certificate ID</p>
                                            <p className="font-mono">{cert.certificateNumber}</p>
                                        </div>
                                        <div>
                                            <p className="text-base-content/60">Issue Date</p>
                                            <p>{new Date(cert.issueDate).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="card-actions mt-4">
                                        <a href={cert.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm gap-2">
                                            <DocumentArrowDownIcon className="h-4 w-4" />
                                            Download
                                        </a>
                                        <button className="btn btn-ghost btn-sm gap-2" onClick={() => navigator.share?.({ url: cert.pdfUrl, title: `Certificate: ${cert.course?.title}` })}>
                                            <ShareIcon className="h-4 w-4" />
                                            Share
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">🎓</div>
                        <h3 className="text-xl font-semibold mb-2">No certificates yet</h3>
                        <p className="text-base-content/60">Complete courses to earn certificates</p>
                    </div>
                )}
            </div>
        </>
    );
}
