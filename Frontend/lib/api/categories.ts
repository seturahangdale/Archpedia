import { API_BASE_URL } from './config';
import { Category } from '@/types';

const CATEGORY_API_URL = `${API_BASE_URL}/categories`;

export interface Subcategory {
    id: string;
    name: string;
    slug: string;
    categoryId: string;
}

/**
 * Fetch all categories
 */
export async function getCategories(): Promise<Category[]> {
    const response = await fetch(CATEGORY_API_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
}

/**
 * Fetch a single category by ID
 */
export async function getCategory(id: string): Promise<Category> {
    const response = await fetch(`${CATEGORY_API_URL}/${id}`);
    if (!response.ok) throw new Error('Failed to fetch category');
    return response.json();
}

/**
 * Fetch a single category by Slug
 */
export async function getCategoryBySlug(slug: string): Promise<Category> {
    const response = await fetch(`${CATEGORY_API_URL}/slug/${slug}`);
    if (!response.ok) throw new Error('Failed to fetch category by slug');
    return response.json();
}

/**
 * Create a new category (Admin Only)
 */
export async function createCategory(category: Partial<Category>): Promise<Category> {
    const token = localStorage.getItem('token');
    const response = await fetch(CATEGORY_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(category)
    });

    if (!response.ok) throw new Error('Failed to create category');
    return response.json();
}

/**
 * Update an existing category (Admin Only)
 */
export async function updateCategory(id: string, category: Partial<Category>): Promise<boolean> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${CATEGORY_API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(category)
    });

    return response.ok;
}

/**
 * Delete a category (Admin Only)
 */
export async function deleteCategory(id: string): Promise<boolean> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${CATEGORY_API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    return response.ok;
}

/**
 * Add a subcategory (Admin Only)
 */
export async function addSubcategory(name: string, categoryId: string): Promise<Subcategory> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${CATEGORY_API_URL}/subcategories`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, categoryId })
    });

    if (!response.ok) throw new Error('Failed to add subcategory');
    return response.json();
}

/**
 * Delete a subcategory (Admin Only)
 */
export async function deleteSubcategory(id: string): Promise<boolean> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${CATEGORY_API_URL}/subcategories/${id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    return response.ok;
}
