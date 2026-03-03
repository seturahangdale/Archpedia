'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProjectStore } from '@/store/project-store';
import { useCategoryStore } from '@/store/category-store';
import { Project, ProjectImages } from '@/types';
import { ArrowLeft, Save, Upload, X, Image as ImageIcon, Loader2, FileCode, Box, Image, Layers } from 'lucide-react';
import { getImageUrl, API_BASE_URL } from '@/lib/api/config';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const isNew = id === 'new';
    const { projects, addProject, updateProject, getProjectById, fetchProjects } = useProjectStore();
    const { categories, fetchCategories } = useCategoryStore();
    const [mounted, setMounted] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [uploadError, setUploadError] = useState('');

    // Technical Vault states
    const [newCadFile, setNewCadFile] = useState<File | null>(null);
    const [newMaxFile, setNewMaxFile] = useState<File | null>(null);
    // Gallery: string = existing saved path, File = new upload to process
    const [galleryItems, setGalleryItems] = useState<(string | File)[]>([]);

    const [formData, setFormData] = useState<Partial<Project>>({
        title: '',
        category: 'Residential',
        subcategory: '',
        description: '',
        plotSize: '',
        images: { main: '' },
        imagePath: '',
        cadFile: '',
        maxFile: '',
        elevationFile: '',
        isFeatured: false,
        isTrending: false,
        isLoved: false,
        isInterior: false,
        isVisibleToUser: true,
        sampleFile: '',
        floors: 1,
        facing: '',
        style: '',
    });

    useEffect(() => {
        setMounted(true);
        const init = async () => {
            // Always fetch latest to ensure new categories/projects show up
            await Promise.all([
                fetchProjects(),
                fetchCategories()
            ]);

            if (!isNew) {
                const p = getProjectById(id);
                if (p) {
                    setFormData(p);
                    if (p.imagePath) {
                        setImagePreview(getImageUrl(p.imagePath));
                    }
                    // Initialize gallery with all existing images
                    const existing: string[] = [
                        ...(p.images?.elevation3D || []),
                        ...(p.images?.siteView || []),
                        ...(p.images?.interior || []),
                        ...(p.images?.floorPlan3D || []),
                    ].filter(Boolean) as string[];
                    setGalleryItems(existing);
                } else {
                    router.push('/admin/projects');
                }
            }
        };
        init();
    }, [id, isNew, getProjectById, fetchProjects, fetchCategories, router]);

    if (!mounted) return <div className="p-8 flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={20} /> Loading project editor...</div>;

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setUploadError('Invalid file type. Only JPG, PNG, and WEBP are allowed.');
            return;
        }

        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            setUploadError('File size exceeds 5MB limit.');
            return;
        }

        setUploadError('');
        setImageFile(file);
        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);
    };

    const uploadImage = async (): Promise<string | null> => {
        if (!imageFile) return formData.imagePath || null;

        setUploading(true);
        setUploadError('');

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/admin/login');
                return null;
            }

            const uploadFormData = new FormData();
            uploadFormData.append('file', imageFile);

            const res = await fetch(`${API_BASE_URL}/upload/project`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: uploadFormData
            });

            if (!res.ok) {
                if (res.status === 401 || res.status === 403) {
                    router.push('/admin/login');
                    return null;
                }
                const error = await res.json();
                throw new Error(error.message || 'Upload failed');
            }

            const result = await res.json();
            return result.data; // Returns relative path: /uploads/projects/xyz.jpg
        } catch (err) {
            console.error('Image upload error:', err);
            setUploadError(err instanceof Error ? err.message : 'Failed to upload image');
            return null;
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setUploadError('');

        try {
            if (isNew && !imageFile) {
                setUploadError('Please select a main project image');
                setSaving(false);
                return;
            }

            let finalFormData = { ...formData };

            // 1. Upload Main Project Image (to existing backend)
            if (imageFile) {
                toast.loading('Uploading main image...', { id: 'project-save' });
                const uploadedPath = await uploadImage();
                if (!uploadedPath) {
                    toast.error('Main image upload failed', { id: 'project-save' });
                    setSaving(false);
                    return;
                }
                finalFormData.imagePath = uploadedPath;
            }

            // 2. Upload Technical Files
            const token = localStorage.getItem('token');
            const uploadSingleFile = async (file: File): Promise<string> => {
                const fd = new FormData();
                fd.append('file', file);
                const res = await fetch(`${API_BASE_URL}/upload/file`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token!}` },
                    body: fd
                });
                if (!res.ok) throw new Error(`File upload failed: ${file.name}`);
                const json = await res.json();
                return json.data;
            };

            try {
                if (newCadFile) {
                    toast.loading('Uploading CAD file...', { id: 'project-save' });
                    finalFormData.cadFile = await uploadSingleFile(newCadFile);
                }
                if (newMaxFile) {
                    toast.loading('Uploading MAX file...', { id: 'project-save' });
                    finalFormData.maxFile = await uploadSingleFile(newMaxFile);
                }

                // Gallery: keep existing string paths, upload File objects
                const existingPaths = galleryItems.filter(i => typeof i === 'string') as string[];
                const newFiles = galleryItems.filter(i => i instanceof File) as File[];
                if (newFiles.length > 0) {
                    toast.loading('Uploading images...', { id: 'project-save' });
                }
                const uploadedPaths = newFiles.length > 0
                    ? await Promise.all(newFiles.map(f => uploadSingleFile(f)))
                    : [];
                finalFormData.images = {
                    ...(finalFormData.images || { main: '' }),
                    elevation3D: [...existingPaths, ...uploadedPaths]
                };
            } catch (e) {
                console.error('Upload error:', e);
                toast.error('Upload failed', { id: 'project-save' });
                throw new Error('Failed to upload files. Please try again.');
            }

            // 3. Save to SQL Server Database (via existing backend)
            toast.loading('Saving project data...', { id: 'project-save' });
            if (isNew) {
                await addProject(finalFormData);
            } else {
                await updateProject(id, finalFormData);
            }

            toast.success(isNew ? 'Project created successfully!' : 'Project updated successfully!', { id: 'project-save' });
            router.push('/admin/projects');
        } catch (error) {
            console.error('Save failed:', error);
            const msg = error instanceof Error ? error.message : 'Unknown error';
            setUploadError(`Failed to save project: ${msg}`);
            toast.error(`Save failed: ${msg}`, { id: 'project-save' });
        } finally {
            setSaving(false);
            setUploading(false);
        }
    };

    const toggleFlag = (flag: keyof Project) => {
        setFormData(prev => ({ ...prev, [flag]: !prev[flag] }));
    };

    const handleImageAdd = (category: keyof ProjectImages) => {
        const url = prompt("Enter image URL:");
        if (!url) return;

        setFormData(prev => {
            const currentImages = prev.images || { main: '' };
            if (category === 'main') {
                return { ...prev, images: { ...currentImages, main: url } };
            } else {
                return {
                    ...prev,
                    images: {
                        ...currentImages,
                        [category]: [...(currentImages[category] || []), url]
                    }
                };
            }
        });
    };

    const handleRemoveImage = (category: keyof ProjectImages, index: number) => {
        setFormData(prev => {
            const currentImages = prev.images!;
            if (category === 'main') return prev;

            return {
                ...prev,
                images: {
                    ...currentImages,
                    [category]: (currentImages[category] as string[]).filter((_, i) => i !== index)
                }
            };
        });
    };

    // ── Sub-component: Single File Manager (CAD / MAX) ──
    const FileManagerSection = ({
        label, icon: Icon, acceptExt, existingPath, newFile, onNewFile, onRemove
    }: {
        label: string; icon: any; acceptExt: string;
        existingPath?: string; newFile: File | null;
        onNewFile: (f: File | null) => void; onRemove: () => void;
    }) => {
        const name = existingPath ? existingPath.split('/').pop()?.split('?')[0] || existingPath : null;
        return (
            <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
                {newFile ? (
                    <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Icon size={18} /></div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold text-emerald-600 uppercase mb-0.5">New — Not saved yet</p>
                            <p className="text-sm font-medium text-slate-700 truncate">{newFile.name}</p>
                        </div>
                        <button type="button" onClick={() => onNewFile(null)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"><X size={16} /></button>
                    </div>
                ) : name ? (
                    <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shrink-0"><Icon size={18} /></div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold text-blue-500 uppercase mb-0.5">Saved File</p>
                            <p className="text-sm font-medium text-slate-700 truncate">{name}</p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                            <label className="px-2.5 py-1.5 text-[10px] font-black bg-white border border-slate-200 text-slate-600 rounded-lg cursor-pointer hover:bg-slate-50 uppercase tracking-wide">
                                Replace
                                <input type="file" accept={acceptExt} className="hidden" onChange={e => e.target.files?.[0] && onNewFile(e.target.files[0])} />
                            </label>
                            <button type="button" onClick={onRemove} className="px-2.5 py-1.5 text-[10px] font-black bg-red-50 border border-red-100 text-red-500 rounded-lg hover:bg-red-100 uppercase tracking-wide">Remove</button>
                        </div>
                    </div>
                ) : (
                    <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-slate-50 transition text-center">
                        <div className="p-3 bg-slate-100 text-slate-400 rounded-full"><Icon size={22} /></div>
                        <p className="text-sm font-medium text-slate-500">Click to select file</p>
                        <input type="file" accept={acceptExt} className="hidden" onChange={e => e.target.files?.[0] && onNewFile(e.target.files[0])} />
                    </label>
                )}
            </div>
        );
    };

    // ── Sub-component: Image Gallery Manager ──
    const ImageGalleryManager = ({ label, items, setItems }: {
        label: string;
        items: (string | File)[];
        setItems: React.Dispatch<React.SetStateAction<(string | File)[]>>;
    }) => {
        const { getRootProps, getInputProps, isDragActive } = useDropzone({
            accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
            multiple: true,
            onDrop: (files) => setItems(prev => [...prev, ...files]),
        });
        const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx));
        return (
            <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">{label} <span className="text-slate-400 font-normal normal-case">({items.length} images)</span></label>
                {items.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                        {items.map((item, idx) => (
                            <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100" style={{ aspectRatio: '4/3' }}>
                                {typeof item === 'string' ? (
                                    <img src={getImageUrl(item)} alt={`img-${idx}`} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50">
                                        <ImageIcon size={24} className="text-emerald-400 mb-1" />
                                        <p className="text-[10px] text-emerald-600 font-bold px-2 text-center truncate w-full">{item.name}</p>
                                    </div>
                                )}
                                {typeof item !== 'string' && (
                                    <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-emerald-500 text-white text-[9px] font-black rounded uppercase">NEW</div>
                                )}
                                <button type="button" onClick={() => removeItem(idx)}
                                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full md:opacity-0 md:group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-md">
                                    <X size={12} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-4 cursor-pointer text-center transition ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                    }`}>
                    <input {...getInputProps()} />
                    <p className="text-sm font-medium text-slate-500">
                        {isDragActive ? '📂 Drop images here' : items.length > 0 ? '+ Add More Images' : '📷 Drag & drop or click to add images'}
                    </p>
                </div>
            </div>
        );
    };

    // (Legacy FileUploadZone kept for compatibility)
    const FileUploadZone = ({
        label, icon: Icon, accept, multiple = false, value, existingPath, onSelect, onClear
    }: any) => {
        const { getRootProps, getInputProps, isDragActive } = useDropzone({
            accept,
            multiple,
            onDrop: (acceptedFiles) => {
                if (multiple) {
                    onSelect([...(value || []), ...acceptedFiles]);
                } else {
                    onSelect(acceptedFiles[0]);
                }
            },
        });

        // Show existing saved file name from DB path
        const existingFileName = existingPath
            ? existingPath.split('/').pop()?.split('?')[0] || existingPath
            : null;

        // Has a newly selected file
        const hasNewFile = multiple ? (value && value.length > 0) : !!value;
        // Has an already saved file in DB
        const hasSavedFile = !hasNewFile && !!existingFileName;

        return (
            <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
                <div
                    {...getRootProps()}
                    className={`relative border-2 border-dashed rounded-xl p-6 transition-all cursor-pointer flex flex-col items-center justify-center text-center
              ${isDragActive ? 'border-blue-500 bg-blue-50/50 scale-[1.01]' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'}
              ${hasNewFile ? 'bg-emerald-50/30 border-emerald-200' : ''}
              ${hasSavedFile ? 'bg-blue-50/30 border-blue-200' : ''}`}
                >
                    <input {...getInputProps()} />
                    {hasNewFile ? (
                        // Newly selected file (not yet saved)
                        <div className="flex flex-col items-center gap-2">
                            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
                                <Icon size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-emerald-700">
                                    {multiple ? `${value.length} files selected` : value.name}
                                </p>
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); onClear(); }}
                                    className="text-xs text-red-500 hover:underline mt-1"
                                >
                                    Clear Selection
                                </button>
                            </div>
                        </div>
                    ) : hasSavedFile ? (
                        // Already saved file from DB — show it!
                        <div className="flex flex-col items-center gap-2 w-full">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                                <Icon size={24} />
                            </div>
                            <div className="w-full">
                                <p className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">Saved File</p>
                                <p className="text-sm font-medium text-slate-700 break-all px-2">
                                    {existingFileName}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-2">Drop or click to replace</p>
                            </div>
                        </div>
                    ) : (
                        // No file at all
                        <>
                            <div className={`p-3 rounded-full mb-3 ${isDragActive ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                                <Icon size={24} />
                            </div>
                            <p className="text-sm font-medium text-slate-600">
                                {isDragActive ? 'Drop files here' : 'Drag & drop or click to select'}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1">
                                {Object.keys(accept).join(', ')}
                            </p>
                        </>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-20 px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <Link href="/admin/projects" className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 transition shadow-sm">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                            {isNew ? 'New Architectural Project' : 'Refine Project Details'}
                        </h1>
                        <p className="text-sm font-medium text-slate-500">
                            {isNew ? 'Design your new masterpiece and prepare for launch.' : 'Keep your project documentation up-to-date and professional.'}
                        </p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Main Content Area (Spans 8 columns) */}
                <div className="lg:col-span-8 space-y-8">
                    {/* General Info */}
                    <div className="bg-white p-5 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-6 overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-slate-900 opacity-5" />
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-200 shrink-0">
                                <Layers size={20} />
                            </div>
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">General Information</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Project Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={e => setFormData(prevState => ({ ...prevState, title: e.target.value }))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-medium placeholder:text-slate-400"
                                    placeholder="e.g. Modern Minimalist Villa"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Category</label>
                                <select
                                    value={formData.category}
                                    onChange={e => {
                                        const catName = e.target.value;
                                        setFormData(prevState => ({
                                            ...prevState,
                                            category: catName,
                                            subcategory: '' // Reset subcategory when category changes
                                        }));
                                    }}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-bold text-slate-700 active:scale-[0.99]"
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Subcategory</label>
                                <select
                                    value={formData.subcategory || ''}
                                    onChange={e => setFormData(prevState => ({ ...prevState, subcategory: e.target.value }))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-bold text-slate-700 active:scale-[0.99]"
                                >
                                    <option value="">Select Subcategory</option>
                                    {categories.find(c => c.name.toLowerCase() === formData.category?.toLowerCase())?.subcategories.map(sub => (
                                        <option key={sub.id} value={sub.name}>{sub.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-3 md:col-span-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Plot Size</label>
                                    <input
                                        type="text"
                                        value={formData.plotSize || ''}
                                        onChange={e => setFormData(prevState => ({ ...prevState, plotSize: e.target.value }))}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-medium"
                                        placeholder="e.g. 30'x45'"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Floors</label>
                                    <input
                                        type="number"
                                        value={formData.floors || ''}
                                        onChange={e => setFormData(prevState => ({ ...prevState, floors: parseInt(e.target.value) || 0 }))}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-medium"
                                        placeholder="1"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Facing</label>
                                    <input
                                        type="text"
                                        value={formData.facing || ''}
                                        onChange={e => setFormData(prevState => ({ ...prevState, facing: e.target.value }))}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-medium"
                                        placeholder="East"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Architectural Style</label>
                                <input
                                    type="text"
                                    value={formData.style || ''}
                                    onChange={e => setFormData(prevState => ({ ...prevState, style: e.target.value }))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-medium"
                                    placeholder="Modern / Contemporary / Traditional"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Description</label>
                            <textarea
                                rows={4}
                                value={formData.description || ''}
                                onChange={e => setFormData(prevState => ({ ...prevState, description: e.target.value }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-950 focus:bg-white transition-all text-sm font-medium resize-none"
                                placeholder="Describe the architectural journey..."
                            />
                        </div>
                    </div>

                    {/* Main Image Upload */}
                    <div className="bg-white p-5 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-6 relative overflow-hidden">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100 shrink-0">
                                    <ImageIcon size={20} />
                                </div>
                                <h2 className="text-xl font-black text-slate-900 tracking-tight">Core Visual Experience</h2>
                            </div>
                            <label className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition cursor-pointer text-xs font-black uppercase tracking-widest active:scale-95">
                                <Upload size={14} />
                                <span>Change Image</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageSelect}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        <div className="space-y-4">
                            {uploadError && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-4 text-red-700 animate-in fade-in slide-in-from-top-2">
                                    <X size={18} className="mt-0.5 shrink-0" />
                                    <div className="text-xs font-bold uppercase tracking-tight">{uploadError}</div>
                                </div>
                            )}

                            {imagePreview ? (
                                <div className="relative group">
                                    <div className="relative aspect-[16/9] w-full bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-inner group-hover:shadow-xl transition-all duration-500">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                                    </div>
                                    <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 shadow-xl text-xs font-black text-slate-800 uppercase tracking-widest">
                                        Live Preview
                                    </div>
                                </div>
                            ) : (
                                <div className="aspect-[16/9] w-full flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl group hover:border-indigo-400 transition-all cursor-pointer" onClick={() => (document.querySelector('input[type="file"]') as HTMLElement)?.click()}>
                                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 mb-4 group-hover:scale-110 transition-transform">
                                        <Upload size={32} className="text-slate-300" />
                                    </div>
                                    <p className="text-sm font-black text-slate-800 uppercase tracking-widest">Upload Main Cover</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Maximum resolution supported: 5000px</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar (Spans 4 columns) */}
                <div className="lg:col-span-4 space-y-8">
                    {/* Local Server File Management */}
                    <div className="bg-white p-5 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-6 relative overflow-hidden">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">Technical Vault</h2>
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] font-black rounded-md uppercase tracking-widest ring-1 ring-blue-200">Local Disk</span>
                        </div>

                        <div className="space-y-5">
                            <FileManagerSection
                                label="CAD Source (.DWG)"
                                icon={FileCode}
                                acceptExt=".dwg,.zip,.rar"
                                existingPath={formData.cadFile}
                                newFile={newCadFile}
                                onNewFile={setNewCadFile}
                                onRemove={() => setFormData(p => ({ ...p, cadFile: '' }))}
                            />

                            <FileManagerSection
                                label="3DS Max Source (.MAX)"
                                icon={Box}
                                acceptExt=".max,.zip,.rar"
                                existingPath={formData.maxFile}
                                newFile={newMaxFile}
                                onNewFile={setNewMaxFile}
                                onRemove={() => setFormData(p => ({ ...p, maxFile: '' }))}
                            />

                            <ImageGalleryManager
                                label="Project Gallery (Elevation & Views)"
                                items={galleryItems}
                                setItems={setGalleryItems}
                            />

                            <div className="pt-4 border-t border-slate-50">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 pl-1">Public Verification PDF</label>
                                <div className="relative group">
                                    <input
                                        type="text"
                                        value={formData.sampleFile || ''}
                                        onChange={e => setFormData(prev => ({ ...prev, sampleFile: e.target.value }))}
                                        className="w-full px-4 py-3 bg-blue-50/30 border border-blue-100 rounded-xl text-sm font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-blue-900 placeholder:text-blue-300"
                                        placeholder="Paste Public Link Here..."
                                    />
                                </div>
                                <p className="text-[10px] text-blue-500 mt-2 font-bold uppercase tracking-wider pl-1">Direct verification access</p>
                            </div>
                        </div>
                    </div>

                    {/* Flags & Visibility */}
                    <div className="bg-white p-5 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Status & Visibility</h2>
                        <div className="space-y-3">
                            <button
                                type="button"
                                onClick={() => toggleFlag('isVisibleToUser')}
                                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${formData.isVisibleToUser ? 'bg-emerald-50 border-emerald-100 text-emerald-900' : 'bg-slate-50 border-slate-100 text-slate-500 opacity-60'}`}
                            >
                                <span className="font-black text-xs uppercase tracking-widest">Publicly Visible</span>
                                <div className={`w-10 h-6 rounded-full relative transition-colors ${formData.isVisibleToUser ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isVisibleToUser ? 'left-5' : 'left-1'}`} />
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => toggleFlag('isFeatured')}
                                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${formData.isFeatured ? 'bg-amber-50 border-amber-100 text-amber-900 ring-2 ring-amber-100' : 'bg-slate-50 border-slate-100 text-slate-500'}`}
                            >
                                <span className="font-black text-xs uppercase tracking-widest">Mark Featured</span>
                                <div className={`w-10 h-6 rounded-full relative transition-colors ${formData.isFeatured ? 'bg-amber-500' : 'bg-slate-300'}`}>
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isFeatured ? 'left-5' : 'left-1'}`} />
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => toggleFlag('isTrending')}
                                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${formData.isTrending ? 'bg-indigo-50 border-indigo-100 text-indigo-900 ring-2 ring-indigo-100' : 'bg-slate-50 border-slate-100 text-slate-500'}`}
                            >
                                <span className="font-black text-xs uppercase tracking-widest">Mark Trending</span>
                                <div className={`w-10 h-6 rounded-full relative transition-colors ${formData.isTrending ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isTrending ? 'left-5' : 'left-1'}`} />
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                        <button
                            type="submit"
                            disabled={uploading || saving}
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                        >
                            {(uploading || saving) ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    <span className="uppercase tracking-widest">Processing...</span>
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    <span className="uppercase tracking-widest">{isNew ? 'Publish Project' : 'Commit Changes'}</span>
                                </>
                            )}
                        </button>
                        <Link href="/admin/projects" className="w-full py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-sm font-black text-center uppercase tracking-widest hover:bg-slate-50 transition-all">
                            Discard Changes
                        </Link>
                    </div>
                </div>
            </form>
        </div>
    );
}
