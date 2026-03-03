import { create } from 'zustand';
import * as pricingApi from '@/lib/api/pricing';
import toast from 'react-hot-toast';

/**
 * Pricing Store
 * 
 * Backend-ready architecture:
 * - Manages 3-tier pricing model (Basic, Professional, Enterprise)
 * - Used by both Admin Pricing UI and User Order page
 * - Synchronously fetches from .NET backend
 */

export interface PricingPlan {
    id: string;
    name: string;
    price: number;
    designs: number;
    description: string;
    features: string[];
    popular: boolean;
    ctaLabel: string;
}

interface PricingState {
    plans: PricingPlan[];
    loading: boolean;
    error: string | null;

    // Actions
    fetchPlans: () => Promise<void>;
    updatePlan: (id: string, updates: Partial<PricingPlan>) => Promise<void>;
    togglePopular: (id: string) => void;
    getPlanById: (id: string) => PricingPlan | undefined;
}

export const usePricingStore = create<PricingState>((set, get) => ({
    plans: [],
    loading: false,
    error: null,

    /**
     * Fetch pricing plans from API
     */
    fetchPlans: async () => {
        set({ loading: true, error: null });
        try {
            const plans = await pricingApi.getPricingPlans();
            set({ plans, loading: false });
        } catch (error) {
            set({ error: (error as Error).message, loading: false });
        }
    },

    /**
     * Update a pricing plan
     */
    updatePlan: async (id, updates) => {
        set({ loading: true });
        try {
            await pricingApi.updatePricingPlan(id, updates);
            const plans = await pricingApi.getPricingPlans();
            set({ plans, loading: false });
            toast.success('Pricing plan updated successfully!');
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            console.error('Failed to update plan:', error);
            toast.error(`Update failed: ${message}`);
        }
    },

    /**
     * Toggle "Most Popular" flag (only one plan can be popular)
     */
    togglePopular: (id) => {
        set((state) => ({
            plans: state.plans.map((p) => ({
                ...p,
                popular: p.id === id ? !p.popular : false
            }))
        }));
    },

    /**
     * Get plan by ID (synchronous helper)
     */
    getPlanById: (id) => {
        return get().plans.find((p) => p.id === id);
    }
}));
