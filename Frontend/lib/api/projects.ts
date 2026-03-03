import { Project, PaginatedResponse } from '@/types';
import { ProjectSearchFilters } from '@/types/search';
import { API_BASE_URL } from './config';

const PROJECT_API_URL = `${API_BASE_URL}/projects`;

/**
 * Fetch all projects (paginated)
 */
export async function getProjects(page = 1, pageSize = 20): Promise<PaginatedResponse<Project>> {
    const response = await fetch(`${PROJECT_API_URL}?page=${page}&pageSize=${pageSize}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch projects');
    return response.json();
}

/**
 * Search projects with filters (paginated)
 */
export async function searchProjects(filters: ProjectSearchFilters): Promise<PaginatedResponse<Project>> {
    const params = new URLSearchParams();

    // Dynamically add only defined filters to query string
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            params.append(key, value.toString());
        }
    });

    const response = await fetch(`${PROJECT_API_URL}/search?${params.toString()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to search projects');
    return response.json();
}

/**
 * Fetch a single project by ID
 */
export async function getProjectById(id: string): Promise<Project | null> {
    const response = await fetch(`${PROJECT_API_URL}/${id}`, { cache: 'no-store' });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Failed to fetch project');
    return response.json();
}

/**
 * Fetch projects by category (paginated)
 */
export async function getProjectsByCategory(category: string, page = 1, pageSize = 20): Promise<PaginatedResponse<Project>> {
    const response = await fetch(`${PROJECT_API_URL}/category/${category}?page=${page}&pageSize=${pageSize}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch projects by category');
    return response.json();
}

/**
 * Fetch featured projects
 */
export async function getFeaturedProjects(): Promise<Project[]> {
    const response = await fetch(`${PROJECT_API_URL}/featured`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch featured projects');
    return response.json();
}

/**
 * Fetch trending projects
 */
export async function getTrendingProjects(): Promise<Project[]> {
    const response = await fetch(`${PROJECT_API_URL}/trending`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch trending projects');
    return response.json();
}

/**
 * Create a new project (Admin Only)
 */
export async function createProject(project: Partial<Project>): Promise<Project> {
    const token = localStorage.getItem('token');
    const response = await fetch(PROJECT_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(project)
    });

    if (!response.ok) {
        let errorMsg = `Failed to create project (${response.status})`;
        try {
            const errorData = await response.json();
            console.error('API Error Details:', errorData);

            if (errorData.errors) {
                // Flatten ASP.NET validation errors
                const details = Object.entries(errorData.errors)
                    .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`)
                    .join(' | ');
                errorMsg = `Validation Error: ${details}`;
            } else {
                errorMsg = errorData.message || errorData.title || errorMsg;
            }
        } catch (err) {
            console.error('Could not parse error response');
        }
        throw new Error(errorMsg);
    }
    return response.json();
}

/**
 * Update an existing project (Admin Only)
 */
export async function updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${PROJECT_API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to update project (${response.status})`);
    }
    return response.json();
}

/**
 * Delete a project (Admin Only)
 */
export async function deleteProject(id: string): Promise<void> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${PROJECT_API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) throw new Error('Failed to delete project');
}

/**
 * Toggle project visibility (Admin Only)
 */
export async function toggleProjectVisibility(id: string): Promise<void> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${PROJECT_API_URL}/${id}/toggle-visibility`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) throw new Error('Failed to toggle visibility');
}
