import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { userAPI, authAPI } from '../../services/api';
import { useAuthStore } from '../../store';
import { CameraIcon } from '@heroicons/react/24/outline';

export default function Profile() {
    const { user, updateUser } = useAuthStore();
    const queryClient = useQueryClient();
    const [avatarPreview, setAvatarPreview] = useState(null);

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: { name: user?.name, bio: user?.bio || '' }
    });

    const updateMutation = useMutation({
        mutationFn: userAPI.updateProfile,
        onSuccess: (data) => {
            updateUser(data.data);
            toast.success('Profile updated!');
            queryClient.invalidateQueries(['profile']);
        },
        onError: (error) => toast.error(error.message)
    });

    const avatarMutation = useMutation({
        mutationFn: (file) => {
            const formData = new FormData();
            formData.append('avatar', file);
            return userAPI.uploadAvatar(formData);
        },
        onSuccess: (data) => {
            updateUser(data.data);
            toast.success('Avatar updated!');
        },
        onError: (error) => toast.error(error.message)
    });

    const onSubmit = (data) => updateMutation.mutate(data);

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatarPreview(URL.createObjectURL(file));
            avatarMutation.mutate(file);
        }
    };

    return (
        <>
            <Helmet><title>Profile - LearnHub</title></Helmet>
            <div className="max-w-2xl mx-auto space-y-8">
                <div className="card bg-base-100 shadow-md">
                    <div className="card-body">
                        <h2 className="card-title mb-6">Profile Settings</h2>

                        <div className="flex items-center gap-6 mb-6">
                            <div className="relative">
                                <div className="avatar">
                                    <div className="w-24 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                                        <img
                                            src={avatarPreview || user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=6366f1&color=fff&size=200`}
                                            alt={user?.name}
                                        />
                                    </div>
                                </div>
                                <label className="absolute bottom-0 right-0 btn btn-circle btn-sm btn-primary cursor-pointer">
                                    <CameraIcon className="h-4 w-4" />
                                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                                </label>
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg">{user?.name}</h3>
                                <p className="text-base-content/60 capitalize">{user?.role}</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Name</span></label>
                                <input
                                    type="text"
                                    className={`input input-bordered ${errors.name ? 'input-error' : ''}`}
                                    {...register('name', { required: 'Name is required' })}
                                />
                            </div>
                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Email</span></label>
                                <input type="email" className="input input-bordered" value={user?.email} disabled />
                            </div>
                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Bio</span></label>
                                <textarea className="textarea textarea-bordered h-24" {...register('bio')} placeholder="Tell us about yourself..." />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={updateMutation.isPending}>
                                {updateMutation.isPending ? <span className="loading loading-spinner"></span> : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
