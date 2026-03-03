'use client';

import { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    Edit2,
    Save,
    X,
    Image as ImageIcon,
    ArrowUp,
    ArrowDown,
    Eye,
    EyeOff,
    Loader2,
    Upload
} from 'lucide-react';
import { getImageUrl, API_BASE_URL } from '@/lib/api/config';
import {
    getAllSlides,
    createSlide,
    updateSlide,
    deleteSlide,
    toggleSlideStatus,
    HeroSlide
} from '@/lib/api/hero-slides';
import toast from 'react-hot-toast';

export default function HeroSettingsPage() {
    const [slides, setSlides] = useState<HeroSlide[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingSlide, setEditingSlide] = useState<Partial<HeroSlide> | null>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        loadSlides();
    }, []);

    async function loadSlides() {
        try {
            const data = await getAllSlides();
            setSlides(data);
        } catch (error) {
            console.error('Failed to load slides:', error);
            toast.error('Failed to load slides');
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this slide?')) return;
        try {
            await deleteSlide(id);
            setSlides(slides.filter(s => s.id !== id));
            toast.success('Slide deleted');
        } catch (error) {
            toast.error('Failed to delete slide');
        }
    }

    async function handleToggleStatus(id: string) {
        try {
            await toggleSlideStatus(id);
            setSlides(slides.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
            toast.success('Status updated');
        } catch (error) {
            toast.error('Failed to toggle status');
        }
    }

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const uploadHeroImage = async (): Promise<string | null> => {
        if (!imageFile) return editingSlide?.imagePath || null;

        setUploading(true);
        try {
            const token = localStorage.getItem('token');
            const uploadFormData = new FormData();
            uploadFormData.append('file', imageFile);

            const res = await fetch(`${API_BASE_URL}/upload/hero`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: uploadFormData
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.message || `Upload failed with status ${res.status}`);
            }
            const result = await res.json();
            return result.data;
        } catch (error: any) {
            console.error('Upload error:', error);
            toast.error(error.message || 'Failed to upload hero image');
            return null;
        } finally {
            setUploading(false);
        }
    };

    async function handleSave() {
        if (!editingSlide?.title || (!imageFile && !editingSlide?.imagePath)) {
            toast.error('Title and Image are required');
            return;
        }

        setLoading(true);
        try {
            const uploadedPath = await uploadHeroImage();
            if (!uploadedPath) {
                setLoading(false);
                return;
            }

            const slideData = { ...editingSlide, imagePath: uploadedPath };

            if (isAdding) {
                const newSlide = await createSlide(slideData);
                setSlides([...slides, newSlide]);
            } else if (editingSlide.id) {
                await updateSlide(editingSlide.id, slideData);
                setSlides(slides.map(s => s.id === editingSlide.id ? ({ ...s, ...slideData } as HeroSlide) : s));
            }
            setEditingSlide(null);
            setImageFile(null);
            setImagePreview('');
            setIsAdding(false);
            toast.success('Hero slide saved successfully!');
        } catch (error) {
            toast.error('Failed to save slide');
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Hero Slider Settings</h1>
                    <p className="text-slate-500 font-medium">Manage the main homepage atmosphere and visuals</p>
                </div>
                <button
                    onClick={() => {
                        setEditingSlide({ title: '', subtitle: '', imagePath: '', buttonText: 'Browse Designs', buttonLink: '/explore', displayOrder: slides.length + 1, isActive: true });
                        setImagePreview('');
                        setImageFile(null);
                        setIsAdding(true);
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all active:scale-95 font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200"
                >
                    <Plus size={18} />
                    New Slide
                </button>
            </div>

            <div className="grid gap-6">
                {slides.map((slide) => (
                    <div key={slide.id} className="bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row">
                        <div className="relative w-full md:w-80 h-52 bg-slate-100 flex-shrink-0">
                            {slide.imagePath ? (
                                <img src={getImageUrl(slide.imagePath)} alt={slide.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                    <ImageIcon size={48} />
                                </div>
                            )}
                            {!slide.isActive && (
                                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                                    <span className="px-3 py-1 bg-slate-900 text-white text-xs font-bold rounded-full uppercase tracking-wider">Hidden</span>
                                </div>
                            )}
                        </div>

                        <div className="p-6 flex-1 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-bold text-slate-900">{slide.title}</h3>
                                    <span className="text-xs font-mono font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">Order: {slide.displayOrder}</span>
                                </div>
                                <p className="text-slate-600 text-sm line-clamp-2 mb-4">{slide.subtitle}</p>
                                <div className="flex gap-4 text-xs font-semibold text-slate-400">
                                    <span>Btn: {slide.buttonText || 'None'}</span>
                                    <span>Link: {slide.buttonLink || 'None'}</span>
                                </div>
                            </div>

                            <div className="flex gap-2 mt-6 justify-end">
                                <button
                                    onClick={() => handleToggleStatus(slide.id)}
                                    className={`p-2 rounded-lg transition-colors ${slide.isActive ? 'text-slate-400 hover:bg-slate-100' : 'text-blue-600 bg-blue-50'}`}
                                    title={slide.isActive ? 'Hide' : 'Show'}
                                >
                                    {slide.isActive ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                                <button
                                    onClick={() => {
                                        setEditingSlide(slide);
                                        setImagePreview(getImageUrl(slide.imagePath));
                                        setImageFile(null);
                                        setIsAdding(false);
                                    }}
                                    className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                                    title="Edit"
                                >
                                    <Edit2 size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(slide.id)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {slides.length === 0 && !isAdding && (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                        <ImageIcon size={48} className="mx-auto text-slate-300 mb-4" />
                        <h3 className="text-lg font-bold text-slate-900">No slides yet</h3>
                        <p className="text-slate-500">Add your first hero banner slide to get started.</p>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editingSlide && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden mx-auto">
                        <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">{isAdding ? 'Add atmosphere' : 'Refine slide'}</h2>
                            <button onClick={() => setEditingSlide(null)} className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-5 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1 block">Slide Title</label>
                                    <input
                                        type="text"
                                        value={editingSlide.title}
                                        onChange={(e) => setEditingSlide({ ...editingSlide, title: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all text-sm font-medium"
                                        placeholder="e.g. Elevate Your Architectural Vision"
                                    />
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1 block">Subtitle / Description</label>
                                    <textarea
                                        value={editingSlide.subtitle || ''}
                                        onChange={(e) => setEditingSlide({ ...editingSlide, subtitle: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all h-20 resize-none text-sm font-medium"
                                        placeholder="Main descriptive text for the slide..."
                                    />
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1 block">Hero Banner Image</label>
                                    <div className="flex flex-col gap-3">
                                        {imagePreview ? (
                                            <div className="relative aspect-[21/9] w-full bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 group">
                                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                                <div className="absolute inset-0 bg-black/10" />
                                            </div>
                                        ) : (
                                            <div className="aspect-[21/9] w-full flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl">
                                                <ImageIcon size={32} className="text-slate-300 mb-2" />
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Image Selected</p>
                                            </div>
                                        )}
                                        <label className="flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition cursor-pointer font-black text-[10px] uppercase tracking-widest shadow-sm active:scale-95">
                                            <Upload size={16} />
                                            <span>{imagePreview ? 'Change Banner' : 'Browse Local Files'}</span>
                                            <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1 block">Button Text</label>
                                    <input
                                        type="text"
                                        value={editingSlide.buttonText || ''}
                                        onChange={(e) => setEditingSlide({ ...editingSlide, buttonText: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all text-sm font-medium"
                                        placeholder="e.g. Browse Designs"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1 block">Button Link</label>
                                    <input
                                        type="text"
                                        value={editingSlide.buttonLink || ''}
                                        onChange={(e) => setEditingSlide({ ...editingSlide, buttonLink: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all text-sm font-medium"
                                        placeholder="e.g. /explore"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1 block">Sequence Order</label>
                                    <input
                                        type="number"
                                        value={editingSlide.displayOrder}
                                        onChange={(e) => setEditingSlide({ ...editingSlide, displayOrder: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all text-sm font-medium"
                                    />
                                </div>
                                <div className="flex items-center gap-3 pt-4 sm:pt-6">
                                    <input
                                        type="checkbox"
                                        id="isActive"
                                        checked={editingSlide.isActive}
                                        onChange={(e) => setEditingSlide({ ...editingSlide, isActive: e.target.checked })}
                                        className="w-5 h-5 rounded-lg border-slate-200 text-slate-900 focus:ring-slate-900 transition-all cursor-pointer"
                                    />
                                    <label htmlFor="isActive" className="text-xs font-black text-slate-700 uppercase tracking-widest cursor-pointer">Live on Website</label>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-slate-50 border-t flex flex-col-reverse sm:flex-row gap-3 justify-end">
                            <button
                                onClick={() => setEditingSlide(null)}
                                className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100 transition-all font-black text-[10px] uppercase tracking-widest"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="px-8 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all active:scale-95 font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-slate-200 disabled:opacity-50"
                            >
                                {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                <span>{isAdding ? 'Launch Slide' : 'Commit Changes'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
