import { API_BASE_URL } from './config';
import { PricingPlan } from '@/store/pricing-store';

/**
 * Fetch all pricing plans
 */
export async function getPricingPlans(): Promise<PricingPlan[]> {
    const response = await fetch(`${API_BASE_URL}/pricing`);
    if (!response.ok) throw new Error('Failed to fetch pricing plans');
    return response.json();
}

/**
 * Update a pricing plan (Admin only)
 */
export async function updatePricingPlan(id: string, updates: Partial<PricingPlan>): Promise<PricingPlan> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/pricing/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates),
    });

    if (!response.ok) {
        let message = 'Failed to update pricing plan';
        try {
            const error = await response.json();
            message = error.message || message;
        } catch (e) {
            // If body is empty or not JSON (e.g. 401/403/500 with no body)
            if (response.status === 401) message = 'Your session has expired. Please login again.';
            if (response.status === 403) message = 'You do not have permission to perform this action.';
        }
        throw new Error(message);
    }

    const result = await response.json();
    return result.data || result;
}
