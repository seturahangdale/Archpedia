import { API_BASE_URL } from './config';

export interface SiteSettings {
    siteName: string;
    siteLogo?: string;
    contactEmail?: string;
    contactPhone?: string;
    address?: string;
    facebookUrl?: string;
    instagramUrl?: string;
    twitterUrl?: string;
    linkedinUrl?: string;
    metaTitle?: string;
    metaDescription?: string;
    footerText?: string;
    featuredProjectsLimit?: number;
    homeCategoriesLimit?: number;
}

/**
 * Fetch public site settings
 */
export async function getSettings(): Promise<SiteSettings> {
    const response = await fetch(`${API_BASE_URL}/settings`);
    if (!response.ok) throw new Error('Failed to fetch site settings');
    return response.json();
}

/**
 * Update site settings (Admin only)
 */
export async function updateSettings(settings: SiteSettings): Promise<SiteSettings> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/settings`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update site settings');
    }

    const result = await response.json();
    return result.data;
}
