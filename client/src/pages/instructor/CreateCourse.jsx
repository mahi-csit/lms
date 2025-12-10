import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { courseAPI } from '../../services/api';

export default function CreateCourse() {
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors } } = useForm();

    const createMutation = useMutation({
        mutationFn: courseAPI.create,
        onSuccess: (data) => {
            toast.success('Course created! Add modules and lessons.');
            navigate(`/instructor/courses/${data.data._id}/edit`);
        },
        onError: (error) => toast.error(error.message)
    });

    const onSubmit = (data) => {
        const courseData = {
            ...data,
            price: parseFloat(data.price) || 0,
            requirements: data.requirements?.split('\n').filter(r => r.trim()) || [],
            whatYouWillLearn: data.whatYouWillLearn?.split('\n').filter(r => r.trim()) || [],
            tags: data.tags?.split(',').map(t => t.trim()).filter(t => t) || []
        };
        createMutation.mutate(courseData);
    };

    const categories = ['development', 'business', 'design', 'marketing', 'photography', 'music', 'health', 'other'];
    const levels = ['beginner', 'intermediate', 'advanced', 'all-levels'];

    return (
        <>
            <Helmet><title>Create Course - LearnHub</title></Helmet>
            <div className="max-w-3xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">Create New Course</h1>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="card bg-base-100 shadow-md">
                        <div className="card-body">
                            <h2 className="card-title text-lg mb-4">Basic Information</h2>

                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Course Title *</span></label>
                                <input type="text" className={`input input-bordered ${errors.title ? 'input-error' : ''}`} placeholder="e.g., Complete Web Development Bootcamp" {...register('title', { required: 'Title is required', minLength: { value: 5, message: 'Min 5 characters' } })} />
                                {errors.title && <span className="text-error text-sm mt-1">{errors.title.message}</span>}
                            </div>

                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Description *</span></label>
                                <textarea className={`textarea textarea-bordered h-32 ${errors.description ? 'input-error' : ''}`} placeholder="Describe your course..." {...register('description', { required: 'Description is required', minLength: { value: 20, message: 'Min 20 characters' } })} />
                                {errors.description && <span className="text-error text-sm mt-1">{errors.description.message}</span>}
                            </div>

                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Short Description</span></label>
                                <input type="text" className="input input-bordered" placeholder="A brief summary for course cards" {...register('shortDescription')} maxLength={200} />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="form-control">
                                    <label className="label"><span className="label-text font-medium">Category *</span></label>
                                    <select className="select select-bordered" {...register('category', { required: true })}>
                                        {categories.map(cat => <option key={cat} value={cat} className="capitalize">{cat}</option>)}
                                    </select>
                                </div>
                                <div className="form-control">
                                    <label className="label"><span className="label-text font-medium">Level</span></label>
                                    <select className="select select-bordered" {...register('level')}>
                                        {levels.map(level => <option key={level} value={level} className="capitalize">{level.replace('-', ' ')}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="form-control">
                                    <label className="label"><span className="label-text font-medium">Price (USD)</span></label>
                                    <input type="number" className="input input-bordered" placeholder="0 for free" {...register('price')} min="0" step="0.01" />
                                </div>
                                <div className="form-control">
                                    <label className="label"><span className="label-text font-medium">Language</span></label>
                                    <input type="text" className="input input-bordered" placeholder="English" {...register('language')} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card bg-base-100 shadow-md">
                        <div className="card-body">
                            <h2 className="card-title text-lg mb-4">Details</h2>

                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">What You'll Learn (one per line)</span></label>
                                <textarea className="textarea textarea-bordered h-24" placeholder="Build real-world projects\nMaster React and Node.js" {...register('whatYouWillLearn')} />
                            </div>

                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Requirements (one per line)</span></label>
                                <textarea className="textarea textarea-bordered h-24" placeholder="Basic programming knowledge\nA computer with internet" {...register('requirements')} />
                            </div>

                            <div className="form-control">
                                <label className="label"><span className="label-text font-medium">Tags (comma separated)</span></label>
                                <input type="text" className="input input-bordered" placeholder="web development, react, node.js" {...register('tags')} />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button type="submit" className="btn btn-primary flex-1" disabled={createMutation.isPending}>
                            {createMutation.isPending ? <span className="loading loading-spinner"></span> : 'Create Course'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
