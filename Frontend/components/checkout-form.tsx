"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, Loader2, Package, MapPin, Phone, Mail, User } from "lucide-react";
import { useOrderStore } from "@/store/order-store";
import { PricingPlan } from "@/store/pricing-store";
import toast from "react-hot-toast";

interface CheckoutFormProps {
    plan: PricingPlan;
    onClose: () => void;
    onSuccess: () => void;
}

export function CheckoutForm({ plan, onClose, onSuccess }: CheckoutFormProps) {
    const { submitOrder } = useOrderStore();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        city: "",
        notes: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.city.trim()) newErrors.city = "City is required";

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = "Invalid email format";
        }

        // Phone validation (Matching backend: ^\+?[1-9]\d{1,14}$)
        const sanitizedPhone = formData.phone.replace(/\s+/g, '');
        const phoneRegex = /^\+?[1-9]\d{1,14}$/;

        if (!formData.phone) {
            newErrors.phone = "Phone number is required";
        } else if (sanitizedPhone.startsWith('0') || sanitizedPhone.startsWith('+0')) {
            newErrors.phone = "Phone cannot start with 0";
        } else if (!phoneRegex.test(sanitizedPhone)) {
            newErrors.phone = "Invalid format (e.g. +91 9876543210)";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        try {
            // Sanitize phone: remove spaces as backend regex is strict
            const sanitizedPhone = formData.phone.replace(/\s+/g, '');

            await submitOrder({
                ...formData,
                phone: sanitizedPhone,
                packId: plan.id,
            });
            toast.success("Order confirmed! We will contact you shortly.");
            onSuccess();
        } catch (error: any) {
            console.error("Order failed:", error);
            toast.error(error.message || "Order failed. Please check your details.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
            >
                {/* Header */}
                <div className="bg-slate-900 p-6 text-white relative">
                    <button
                        onClick={onClose}
                        className="absolute right-4 top-4 p-2 hover:bg-white/10 rounded-full transition"
                    >
                        <X size={20} />
                    </button>
                    <div className="flex items-center gap-3 mb-2">
                        <Package className="text-blue-400" />
                        <span className="text-blue-400 font-bold uppercase tracking-wider text-xs">Checkout</span>
                    </div>
                    <h2 className="text-2xl font-bold">{plan.name}</h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Complete your order and we&apos;ll contact you for delivery
                    </p>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Full Name</label>
                            <div className="relative">
                                <User className={`absolute left-3 top-1/2 -translate-y-1/2 ${errors.name ? 'text-red-400' : 'text-slate-400'}`} size={16} />
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={(e) => {
                                        setFormData({ ...formData, name: e.target.value });
                                        if (errors.name) setErrors({ ...errors, name: '' });
                                    }}
                                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition text-sm sm:text-base ${errors.name ? 'bg-red-50 border-red-200 focus:ring-red-500/20' : 'bg-slate-50 border-slate-200 focus:ring-blue-500'}`}
                                />
                            </div>
                            {errors.name && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.name}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                            <div className="relative">
                                <Phone className={`absolute left-3 top-1/2 -translate-y-1/2 ${errors.phone ? 'text-red-400' : 'text-slate-400'}`} size={16} />
                                <input
                                    type="tel"
                                    placeholder="+91 98765 43210"
                                    value={formData.phone}
                                    onChange={(e) => {
                                        setFormData({ ...formData, phone: e.target.value });
                                        if (errors.phone) setErrors({ ...errors, phone: '' });
                                    }}
                                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition text-sm sm:text-base ${errors.phone ? 'bg-red-50 border-red-200 focus:ring-red-500/20' : 'bg-slate-50 border-slate-200 focus:ring-blue-500'}`}
                                />
                            </div>
                            {errors.phone && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.phone}</p>}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                        <div className="relative">
                            <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 ${errors.email ? 'text-red-400' : 'text-slate-400'}`} size={16} />
                            <input
                                type="email"
                                placeholder="john@example.com"
                                value={formData.email}
                                onChange={(e) => {
                                    setFormData({ ...formData, email: e.target.value });
                                    if (errors.email) setErrors({ ...errors, email: '' });
                                }}
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition text-sm sm:text-base ${errors.email ? 'bg-red-50 border-red-200 focus:ring-red-500/20' : 'bg-slate-50 border-slate-200 focus:ring-blue-500'}`}
                            />
                        </div>
                        {errors.email && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.email}</p>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">City</label>
                        <div className="relative">
                            <MapPin className={`absolute left-3 top-1/2 -translate-y-1/2 ${errors.city ? 'text-red-400' : 'text-slate-400'}`} size={16} />
                            <input
                                type="text"
                                placeholder="e.g. Mumbai, Delhi, Bangalore"
                                value={formData.city}
                                onChange={(e) => {
                                    setFormData({ ...formData, city: e.target.value });
                                    if (errors.city) setErrors({ ...errors, city: '' });
                                }}
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition text-sm sm:text-base ${errors.city ? 'bg-red-50 border-red-200 focus:ring-red-500/20' : 'bg-slate-50 border-slate-200 focus:ring-blue-500'}`}
                            />
                        </div>
                        {errors.city && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.city}</p>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">Special Instructions (Optional)</label>
                        <textarea
                            placeholder="Any specific requirements or delivery notes..."
                            rows={3}
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition resize-none text-sm sm:text-base"
                        />
                    </div>

                    {/* Pricing Summary */}
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 mt-2">
                        <div className="flex justify-between items-center">
                            <span className="text-slate-600 font-medium">Order Total:</span>
                            <span className="text-xl font-bold text-blue-600">₹{plan.price.toLocaleString()}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 italic">
                            * Payment is usually handled via bank transfer or Cash on Delivery after we confirm your order details.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin" size={20} />
                                Processing...
                            </>
                        ) : (
                            "Confirm Order"
                        )}
                    </button>
                </form>
            </motion.div>
        </div>
    );
}
