'use client';

import { useState, useEffect } from 'react';
import { Package, Calendar, Phone, Mail, ChevronRight, Loader2, Search, Filter } from 'lucide-react';
import { useOrderStore } from '@/store/order-store';
import toast from 'react-hot-toast';

export default function OrdersPage() {
    const { orders, loading, fetchOrders, updateStatus } = useOrderStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, statusFilter]);

    const filteredOrders = orders.filter(order => {
        const matchesSearch =
            order.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.id.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'All' || order.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Pagination logic
    const totalItems = filteredOrders.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedOrders = filteredOrders.slice(startIndex, startIndex + itemsPerPage);

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Orders Management</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        View and manage customer orders for Full Pack delivery
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                        {totalItems} total
                    </span>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by customer name, email or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <Filter size={18} className="text-slate-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="flex-1 md:w-48 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                {loading && orders.length === 0 ? (
                    <div className="p-12 text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
                        <p className="text-slate-500">Fetching live orders...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="p-12 text-center">
                        <Package className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900">No orders found</h3>
                        <p className="text-slate-500 mt-1">Try adjusting your filters or search query.</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Customer</th>
                                        <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Pack Info</th>
                                        <th className="py-3 px-6 font-semibold text-slate-700 text-sm">City</th>
                                        <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Order Date</th>
                                        <th className="py-3 px-6 font-semibold text-slate-700 text-sm">Status</th>
                                        <th className="py-3 px-6 font-semibold text-slate-700 text-sm"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 font-outfit">
                                    {paginatedOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-slate-50/50 transition">
                                            <td className="py-2.5 px-6">
                                                <div className="font-semibold text-slate-900 leading-tight">{order.name}</div>
                                                <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                                    <Mail size={11} /> {order.email}
                                                </div>
                                                <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                                    <Phone size={11} /> {order.phone}
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-6">
                                                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-black uppercase tracking-wider border border-blue-100">
                                                    {order.packName}
                                                </span>
                                                <div className="text-[9px] text-slate-400 mt-0.5 font-mono uppercase">
                                                    ID: {order.id.split('-')[0]}
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-6 text-sm font-semibold text-slate-600 uppercase">
                                                {order.city}
                                            </td>
                                            <td className="py-2.5 px-6 text-sm text-slate-600">
                                                <div className="flex items-center gap-1.5 font-medium">
                                                    <Calendar size={13} className="text-slate-400" />
                                                    {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-6">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => updateStatus(order.id, e.target.value)}
                                                    disabled={loading}
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black border-none cursor-pointer focus:ring-2 focus:ring-blue-500 appearance-none uppercase tracking-wide ${order.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                                        order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                                                            order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                                                'bg-amber-100 text-amber-700'
                                                        }`}
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="Processing">Processing</option>
                                                    <option value="Completed">Completed</option>
                                                    <option value="Cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                            <td className="py-2.5 px-6 text-right">
                                                <button
                                                    onClick={() => {
                                                        const details = `Order Details:\nCustomer: ${order.name}\nEmail: ${order.email}\nPhone: ${order.phone}\nCity: ${order.city}\nPack: ${order.packName}\nNotes: ${order.notes || 'None'}`;
                                                        toast(details, {
                                                            duration: 6000,
                                                            position: 'bottom-center',
                                                            icon: '📝',
                                                            style: {
                                                                borderRadius: '10px',
                                                                background: '#333',
                                                                color: '#fff',
                                                            }
                                                        });
                                                    }}
                                                    className="p-1.5 hover:bg-slate-100 rounded-lg border border-transparent transition text-slate-400 hover:text-blue-600"
                                                >
                                                    <ChevronRight size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer with Pagination */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                            <div className="text-xs font-medium text-slate-500">
                                Showing <span className="text-slate-900">{startIndex + 1}</span> to <span className="text-slate-900">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of <span className="text-slate-900">{totalItems}</span> orders
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-white hover:shadow-sm border border-slate-200 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <div className="px-4 text-xs font-black text-slate-900">
                                    {currentPage} / {totalPages || 1}
                                </div>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages || totalPages === 0}
                                    className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-white hover:shadow-sm border border-slate-200 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
