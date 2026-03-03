import { create } from 'zustand';
import { Project } from '@/types';
import { ProjectSearchFilters } from '@/types/search';
import * as projectsApi from '@/lib/api/projects';
import { MOCK_PROJECTS } from '@/lib/mock-projects';
import toast from 'react-hot-toast';

interface ProjectState {
    projects: Project[];
    loading: boolean;
    error: string | null;

    // Pagination state
    currentPage: number;
    totalPages: number;
    totalCount: number;
    hasMore: boolean;

    // Actions
    fetchProjects: (page?: number, append?: boolean) => Promise<void>;
    fetchProjectsByCategory: (category: string, page?: number, append?: boolean) => Promise<void>;
    searchProjects: (filters: ProjectSearchFilters, append?: boolean) => Promise<void>;
    addProject: (project: Partial<Project>) => Promise<void>;
    updateProject: (id: string, project: Partial<Project>) => Promise<void>;
    deleteProject: (id: string) => Promise<void>;
    toggleVisibility: (id: string) => Promise<void>;
    getProjectById: (id: string) => Project | undefined;
    getVisibleProjects: () => Project[];
}

export const useProjectStore = create<ProjectState>((set, get) => ({
    projects: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 0,
    totalCount: 0,
    hasMore: false,

    fetchProjects: async (page = 1, append = false) => {
        set({ loading: true, error: null });
        try {
            const data = await projectsApi.getProjects(page);
            set(state => ({
                projects: append ? [...state.projects, ...data.items] : data.items,
                loading: false,
                currentPage: data.page,
                totalPages: data.totalPages,
                totalCount: data.totalCount,
                hasMore: data.page < data.totalPages
            }));
        } catch (error) {
            console.error('API Fetch failed:', error);
            set({ error: (error as Error).message, loading: false });
        }
    },

    fetchProjectsByCategory: async (category, page = 1, append = false) => {
        set({ loading: true, error: null });
        try {
            const data = await projectsApi.getProjectsByCategory(category, page);
            set(state => ({
                projects: append ? [...state.projects, ...data.items] : data.items,
                loading: false,
                currentPage: data.page,
                totalPages: data.totalPages,
                totalCount: data.totalCount,
                hasMore: data.page < data.totalPages
            }));
        } catch (error) {
            set({ error: (error as Error).message, loading: false });
        }
    },

    searchProjects: async (filters, append = false) => {
        set({ loading: true, error: null });
        try {
            const data = await projectsApi.searchProjects(filters);
            set(state => ({
                projects: append ? [...state.projects, ...data.items] : data.items,
                loading: false,
                currentPage: data.page,
                totalPages: data.totalPages,
                totalCount: data.totalCount,
                hasMore: data.page < data.totalPages
            }));
        } catch (error) {
            set({ error: (error as Error).message, loading: false });
        }
    },

    addProject: async (project) => {
        set({ loading: true, error: null });
        try {
            await projectsApi.createProject(project);
            await get().fetchProjects(); // Re-fetch to ensure consistency
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            throw error;
        }
    },

    updateProject: async (id, updated) => {
        set({ loading: true, error: null });
        try {
            await projectsApi.updateProject(id, updated);
            await get().fetchProjects(); // Re-fetch
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            throw error;
        }
    },

    deleteProject: async (id) => {
        set({ loading: true, error: null });
        try {
            await projectsApi.deleteProject(id);
            await get().fetchProjects(); // Re-fetch
            toast.success('Project deleted successfully!');
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            toast.error(`Delete failed: ${message}`);
            throw error;
        }
    },

    toggleVisibility: async (id) => {
        try {
            await projectsApi.toggleProjectVisibility(id);
            await get().fetchProjects(); // Re-fetch
            toast.success('Visibility toggled!');
        } catch (error) {
            console.error('Failed to toggle visibility:', error);
            toast.error('Failed to change visibility');
        }
    },

    getProjectById: (id) => get().projects.find((p) => p.id === id),

    getVisibleProjects: () => {
        return get().projects.filter(p => p.isVisibleToUser !== false);
    }
}));
