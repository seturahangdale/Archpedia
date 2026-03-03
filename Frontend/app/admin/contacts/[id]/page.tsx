'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Mail, Phone, Calendar, ArrowLeft, MessageSquare, ExternalLink, Loader2, User, ChevronLeft } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api/config';
import Link from 'next/link';

type Contact = {
    id: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    status: string;
    createdAt: string;
};

export default function ContactDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [contact, setContact] = useState<Contact | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchContact = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/admin/contacts/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    setContact(data);
                }
            } catch (error) {
                console.error("Error fetching contact detail:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchContact();
    }, [id]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'New': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Read': return 'bg-gray-100 text-gray-700 border-gray-200';
            case 'Important': return 'bg-red-100 text-red-700 border-red-200';
            case 'Closed': return 'bg-green-100 text-green-700 border-green-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-500">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                <p className="font-medium">Loading enquiry details...</p>
            </div>
        );
    }

    if (!contact) {
        return (
            <div className="max-w-2xl mx-auto mt-20 p-8 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ArrowLeft size={32} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Contact Not Found</h2>
                <p className="text-slate-500 mt-2">The enquiry you are looking for does not exist or has been deleted.</p>
                <button
                    onClick={() => router.push('/admin/contacts')}
                    className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition"
                >
                    Back to List
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20 font-outfit">
            {/* Navigation & Header */}
            <div className="flex flex-col gap-6">
                <button
                    onClick={() => router.back()}
                    className="group w-fit flex items-center gap-2 text-sm font-black text-slate-500 hover:text-blue-600 transition-colors uppercase tracking-widest"
                >
                    <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-1" />
                    Back to Contacts
                </button>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${getStatusColor(contact.status)}`}>
                                {contact.status || 'New'}
                            </span>
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none italic uppercase">
                            {contact.name}
                        </h1>
                        <p className="text-slate-400 text-xs font-mono mt-3 uppercase">
                            Submission Hash: <span className="text-slate-600 font-bold">{contact.id}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <a
                            href={`mailto:${contact.email}`}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all border-b-4 border-blue-800 active:border-b-0 active:translate-y-1"
                        >
                            <Mail size={16} />
                            Reply via Email
                        </a>
                        <a
                            href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 shadow-lg shadow-emerald-200 transition-all border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1"
                        >
                            <Phone size={16} />
                            WhatsApp
                        </a>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Side: Info Column */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl border-2 border-slate-100 p-1 shadow-sm overflow-hidden">
                        <div className="bg-slate-50/50 p-6 space-y-6">
                            <InfoItem
                                icon={<User className="text-blue-500" size={18} />}
                                label="Contact Name"
                                value={contact.name}
                            />
                            <InfoItem
                                icon={<Mail className="text-slate-400" size={18} />}
                                label="Email Address"
                                value={contact.email}
                                isLink={`mailto:${contact.email}`}
                            />
                            <InfoItem
                                icon={<Phone className="text-slate-400" size={18} />}
                                label="Phone Number"
                                value={contact.phone}
                                isLink={`tel:${contact.phone}`}
                            />
                            <InfoItem
                                icon={<Calendar className="text-slate-400" size={18} />}
                                label="Submitted On"
                                value={new Date(contact.createdAt).toLocaleString('en-US', {
                                    dateStyle: 'long',
                                    timeStyle: 'short'
                                })}
                            />
                        </div>
                    </div>
                </div>

                {/* Right Side: Message Column */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl border-2 border-slate-100 shadow-sm overflow-hidden h-full flex flex-col">
                        <div className="bg-slate-50/80 px-8 py-4 border-b border-slate-100 flex items-center gap-3">
                            <MessageSquare className="text-blue-600" size={20} />
                            <span className="font-black text-xs uppercase tracking-widest text-slate-900">Customer Message</span>
                        </div>
                        <div className="p-10 flex-1 bg-white relative">
                            {/* Decorative quotes */}
                            <div className="absolute top-6 left-6 text-slate-100">
                                <MessageSquare size={120} strokeWidth={1} />
                            </div>
                            <div className="relative z-10">
                                <p className="text-xl text-slate-700 leading-relaxed font-medium whitespace-pre-line italic">
                                    "{contact.message}"
                                </p>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50/30 border-t border-slate-100 text-center">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                end of submission
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoItem({ icon, label, value, isLink }: { icon: React.ReactNode, label: string, value: string, isLink?: string }) {
    return (
        <div className="group">
            <div className="flex items-center gap-2 mb-1">
                {icon}
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
            </div>
            {isLink ? (
                <a href={isLink} className="text-sm font-bold text-slate-900 hover:text-blue-600 flex items-center gap-1 transition-colors">
                    {value}
                    <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
            ) : (
                <p className="text-sm font-bold text-slate-900">{value}</p>
            )}
        </div>
    );
}
