'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    MessageSquare,
    Mail,
    Phone,
    Calendar,
    AlertCircle,
    ExternalLink,
    Loader2,
    Eye,
    ChevronLeft,
    ChevronRight,
    Search,
    Trash2,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api/config';
import toast from 'react-hot-toast';

type Contact = {
    id: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    status: string;
    createdAt: string;
};

type PagedResponse = {
    items: Contact[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
};

export default function ContactsPage() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search and filter state
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Delete confirmation modal
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const pageSize = 5;

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1); // Reset to page 1 when search changes
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const fetchContacts = async () => {
            setLoading(true);
            setError('');

            try {
                // Build query params
                const params = new URLSearchParams({
                    page: page.toString(),
                    pageSize: pageSize.toString(),
                });

                if (debouncedSearch) {
                    params.append('search', debouncedSearch);
                }

                // Get JWT token
                const token = localStorage.getItem('token');

                const res = await fetch(
                    `${API_BASE_URL}/admin/contacts?${params.toString()}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );

                if (!res.ok) {
                    throw new Error(`Failed to load contacts: ${res.status}`);
                }

                const data: PagedResponse = await res.json();

                // Defensive null checks
                setContacts(data?.items ?? []);
                setTotalPages(data?.totalPages ?? 1);
                setTotalCount(data?.totalCount ?? 0);
            } catch (err: any) {
                console.error('Error fetching contacts:', err);
                setError(err.message || 'Failed to load contacts');
                setContacts([]);
                setTotalPages(1);
                setTotalCount(0);
            } finally {
                setLoading(false);
            }
        };

        fetchContacts();
    }, [page, debouncedSearch]);

    // Handle status change
    const handleStatusChange = async (contactId: string, newStatus: string) => {
        try {
            // Optimistic update
            setContacts(prev => prev.map(c =>
                c.id === contactId ? { ...c, status: newStatus } : c
            ));

            const token = localStorage.getItem('token');

            const res = await fetch(
                `${API_BASE_URL}/admin/contacts/${contactId}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            if (!res.ok) {
                throw new Error('Failed to update status');
            }
        } catch (err) {
            console.error('Error updating status:', err);
            // Revert on error - refetch contacts
            const params = new URLSearchParams({
                page: page.toString(),
                pageSize: pageSize.toString(),
            });
            if (debouncedSearch) params.append('search', debouncedSearch);

            const token = localStorage.getItem('token');
            const res = await fetch(
                `${API_BASE_URL}/admin/contacts?${params.toString()}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            const data: PagedResponse = await res.json();
            setContacts(data?.items ?? []);
        }
    };

    // Handle delete
    const handleDelete = async (contactId: string) => {
        try {
            const token = localStorage.getItem('token');

            const res = await fetch(
                `${API_BASE_URL}/admin/contacts/${contactId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (!res.ok) {
                throw new Error('Failed to delete contact');
            }

            // Optimistic update - remove from list
            setContacts(prev => prev.filter(c => c.id !== contactId));
            setTotalCount(prev => prev - 1);
            setDeleteId(null);
        } catch (err) {
            console.error('Error deleting contact:', err);
            toast.error('Failed to delete contact');
            setDeleteId(null);
        }
    };

    // Get status badge color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'New': return 'bg-blue-100 text-blue-700';
            case 'Read': return 'bg-gray-100 text-gray-700';
            case 'Important': return 'bg-red-100 text-red-700';
            case 'Closed': return 'bg-green-100 text-green-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-20">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Contact Enquiries
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                    View and manage customer enquiries and contact form submissions
                </p>
            </div>

            {/* Search */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, email, or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center gap-2 text-slate-600">
                    <Loader2 className="animate-spin" size={18} />
                    Loading contact submissions...
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 text-red-700">
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            {/* Table */}
            {!loading && !error && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    {contacts.length === 0 ? (
                        <div className="p-12 text-center text-slate-500">
                            No contact submissions found
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200">
                                            <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Customer</th>
                                            <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Email</th>
                                            <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Phone</th>
                                            <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Message</th>
                                            <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Status</th>
                                            <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Date</th>
                                            <th className="py-3 px-6 font-semibold text-slate-700 text-sm"></th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-200 font-outfit">
                                        {contacts.map((contact) => (
                                            <tr key={contact.id} className="hover:bg-slate-50/50 transition whitespace-nowrap">
                                                <td className="py-2.5 px-6 font-bold text-slate-900 leading-tight">
                                                    {contact.name}
                                                </td>
                                                <td className="py-2.5 px-6 text-slate-600">
                                                    <div className="flex items-center gap-2">
                                                        <Mail size={12} className="text-slate-400" />
                                                        {contact.email}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 px-6 text-slate-600 font-medium">
                                                    <div className="flex items-center gap-2">
                                                        <Phone size={12} className="text-slate-400" />
                                                        {contact.phone}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 px-6 text-slate-600 max-w-xs truncate text-xs">
                                                    {contact.message}
                                                </td>
                                                <td className="py-2.5 px-6">
                                                    <select
                                                        value={contact.status}
                                                        onChange={(e) => handleStatusChange(contact.id, e.target.value)}
                                                        className={`px-2 py-0.5 rounded-full text-[10px] font-black border-0 cursor-pointer appearance-none uppercase tracking-wide ${getStatusColor(contact.status)}`}
                                                    >
                                                        <option value="New">New</option>
                                                        <option value="Read">Read</option>
                                                        <option value="Important">Important</option>
                                                        <option value="Closed">Closed</option>
                                                    </select>
                                                </td>
                                                <td className="py-2.5 px-6 text-slate-600 text-xs font-semibold">
                                                    <div className="flex items-center gap-1.5 font-medium">
                                                        <Calendar size={13} className="text-slate-400" />
                                                        {new Date(contact.createdAt).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 px-6 text-right">
                                                    <div className="flex items-center gap-1 justify-end">
                                                        <Link
                                                            href={`/admin/contacts/${contact.id}`}
                                                            className="p-1.5 hover:bg-slate-100 rounded-lg border border-transparent transition text-slate-400 hover:text-blue-600"
                                                            title="View Details"
                                                        >
                                                            <Eye size={16} />
                                                        </Link>
                                                        <button
                                                            onClick={() => setDeleteId(contact.id)}
                                                            className="p-1.5 hover:bg-slate-100 rounded-lg border border-transparent transition text-slate-400 hover:text-red-600"
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Footer with Pagination */}
                            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                                <div className="text-xs font-medium text-slate-500">
                                    Showing <span className="text-slate-900">{(page - 1) * pageSize + 1}</span> to <span className="text-slate-900">{Math.min(page * pageSize, totalCount)}</span> of <span className="text-slate-900">{totalCount}</span> entries
                                </div>

                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => setPage(p => p - 1)}
                                        disabled={page === 1}
                                        className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-white hover:shadow-sm border border-slate-200 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <div className="px-4 text-xs font-black text-slate-900">
                                        {page} / {totalPages || 1}
                                    </div>
                                    <button
                                        onClick={() => setPage(p => p + 1)}
                                        disabled={page >= totalPages}
                                        className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-white hover:shadow-sm border border-slate-200 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                                <AlertCircle size={24} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-slate-900 mb-2">
                                    Delete Contact
                                </h3>
                                <p className="text-slate-600 text-sm mb-6">
                                    Are you sure you want to delete this contact? This action cannot be undone.
                                </p>
                                <div className="flex gap-3 justify-end">
                                    <button
                                        onClick={() => setDeleteId(null)}
                                        className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => handleDelete(deleteId)}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
