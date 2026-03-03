'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Star, Plus, X, Loader2 } from 'lucide-react';
import { usePricingStore } from '@/store/pricing-store';

export default function PricingPage() {
    const { plans, loading, fetchPlans, updatePlan, togglePopular } = usePricingStore();
    const [selectedPlan, setSelectedPlan] = useState<string>('');
    const [newFeature, setNewFeature] = useState('');
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [fetchError, setFetchError] = useState(false);

    useEffect(() => {
        fetchPlans().catch(() => setFetchError(true));
    }, [fetchPlans]);

    // Set initial selected plan after loading
    useEffect(() => {
        if (plans.length > 0 && !selectedPlan) {
            setSelectedPlan(plans[0].id);
        }
    }, [plans, selectedPlan]);

    const currentPlan = plans.find(p => p.id === selectedPlan);

    const handleSaveAll = async () => {
        setSaving(true);
        // Our store updates immediately to the backend, but this provides a visual confirmation
        setTimeout(() => {
            setSaving(false);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        }, 800);
    };

    const addFeature = () => {
        if (newFeature.trim() && currentPlan) {
            updatePlan(selectedPlan, {
                features: [...currentPlan.features, newFeature.trim()]
            });
            setNewFeature('');
        }
    };

    const removeFeature = (index: number) => {
        if (currentPlan) {
            updatePlan(selectedPlan, {
                features: currentPlan.features.filter((_, i) => i !== index)
            });
        }
    };

    if (loading && plans.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-96">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
                <p className="text-slate-500">Loading pricing plans...</p>
            </div>
        );
    }

    if (fetchError || (!loading && plans.length === 0)) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
                    <X className="w-8 h-8 text-red-400" />
                </div>
                <div className="text-center">
                    <h3 className="text-lg font-bold text-slate-800">Could not load pricing plans</h3>
                    <p className="text-sm text-slate-500 mt-1">The API server may be unreachable. Check your backend connection.</p>
                    <p className="text-xs text-slate-400 mt-1 font-mono">{process.env.NEXT_PUBLIC_API_URL || 'API URL not set'}</p>
                </div>
                <button
                    onClick={() => { setFetchError(false); fetchPlans().catch(() => setFetchError(true)); }}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!currentPlan) return null;

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Pricing Management</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Manage 3-tier pricing model: Basic, Professional, and Enterprise packs
                    </p>
                </div>
                {success && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg border border-green-200"
                    >
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-sm font-medium">Changes saved successfully</span>
                    </motion.div>
                )}
            </div>

            {/* Plan Selector Tabs */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200">
                    <div className="flex">
                        {plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => setSelectedPlan(plan.id)}
                                className={`flex-1 px-6 py-4 font-semibold text-sm transition relative ${selectedPlan === plan.id
                                    ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                            >
                                <div className="flex items-center justify-center gap-2">
                                    {plan.name}
                                    {plan.popular && (
                                        <Star size={14} className="text-amber-500 fill-amber-500" />
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Plan Editor */}
                <div className="p-6 space-y-6">
                    {/* Price & Designs */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Price (₹)
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
                                <input
                                    type="number"
                                    value={currentPlan.price}
                                    onChange={(e) => updatePlan(selectedPlan, { price: parseInt(e.target.value) || 0 })}
                                    className="w-full pl-8 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Number of Designs
                            </label>
                            <input
                                type="number"
                                value={currentPlan.designs}
                                onChange={(e) => updatePlan(selectedPlan, { designs: parseInt(e.target.value) || 0 })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
                            />
                        </div>
                    </div>

                    {/* Tagline */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Tagline / Description
                        </label>
                        <input
                            type="text"
                            value={currentPlan.description}
                            onChange={(e) => updatePlan(selectedPlan, { description: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Popular Toggle */}
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-100">
                        <div>
                            <h3 className="font-semibold text-blue-900 text-sm">Mark as "Most Popular"</h3>
                            <p className="text-xs text-blue-600 mt-1">
                                Highlights this plan with a badge on the pricing table
                            </p>
                        </div>
                        <button
                            onClick={() => togglePopular(selectedPlan)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${currentPlan.popular ? 'bg-blue-600' : 'bg-slate-300'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${currentPlan.popular ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>

                    {/* Features List */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Features List
                        </label>

                        {/* Add Feature */}
                        <div className="flex gap-2 mb-4">
                            <input
                                type="text"
                                value={newFeature}
                                onChange={(e) => setNewFeature(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addFeature()}
                                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Add new feature..."
                            />
                            <button
                                onClick={addFeature}
                                className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition shadow-sm"
                            >
                                <Plus size={18} />
                            </button>
                        </div>

                        {/* Feature Tags */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {currentPlan.features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 group hover:border-slate-300 transition"
                                >
                                    <span className="flex-1 text-sm text-slate-700">{feature}</span>
                                    <button
                                        onClick={() => removeFeature(index)}
                                        className="text-slate-300 hover:text-red-500 transition md:opacity-0 md:group-hover:opacity-100"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
                <button
                    onClick={handleSaveAll}
                    disabled={saving}
                    className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20 disabled:opacity-50"
                >
                    {saving ? (
                        <>
                            <Loader2 className="animate-spin" size={20} />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save size={20} />
                            Finalize All Plans
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
