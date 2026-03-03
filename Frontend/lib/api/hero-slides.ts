import { API_BASE_URL } from './config';

export interface HeroSlide {
    id: string;
    title: string;
    subtitle?: string;
    imagePath: string;
    buttonText?: string;
    buttonLink?: string;
    displayOrder: number;
    isActive: boolean;
}

const HERO_API_URL = `${API_BASE_URL}/HeroSlides`;

/**
 * Fetch active slides for homepage
 */
export async function getActiveSlides(): Promise<HeroSlide[]> {
    const response = await fetch(HERO_API_URL);
    if (!response.ok) throw new Error('Failed to fetch hero slides');
    return response.json();
}

/**
 * Fetch all slides for admin management
 */
export async function getAllSlides(): Promise<HeroSlide[]> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${HERO_API_URL}/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch all hero slides');
    return response.json();
}

/**
 * Create a new slide
 */
export async function createSlide(slide: Partial<HeroSlide>): Promise<HeroSlide> {
    const token = localStorage.getItem('token');
    const response = await fetch(HERO_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(slide)
    });
    if (!response.ok) throw new Error('Failed to create hero slide');
    return response.json();
}

/**
 * Update an existing slide
 */
export async function updateSlide(id: string, slide: Partial<HeroSlide>): Promise<void> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${HERO_API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(slide)
    });
    if (!response.ok) throw new Error('Failed to update hero slide');
}

/**
 * Delete a slide
 */
export async function deleteSlide(id: string): Promise<void> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${HERO_API_URL}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to delete hero slide');
}

/**
 * Toggle slide active status
 */
export async function toggleSlideStatus(id: string): Promise<void> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${HERO_API_URL}/${id}/toggle-status`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to toggle slide status');
}
