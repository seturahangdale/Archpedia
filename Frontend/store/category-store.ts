import { create } from 'zustand';
import * as categoriesApi from '@/lib/api/categories';
import { CATEGORIES } from '@/lib/constants';
import toast from 'react-hot-toast';

/**
 * Category Store
 */

export interface Subcategory {
    id: string;
    categoryId: string;
    name: string;
    slug: string;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string;
    subcategories: Subcategory[];
    imagePath?: string;
    isVisibleHome: boolean;
}

interface CategoryState {
    categories: Category[];
    loading: boolean;
    error: string | null;

    // Actions
    fetchCategories: () => Promise<void>;
    addCategory: (category: Partial<Category>) => Promise<void>;
    updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
    getCategoryBySlug: (slug: string) => Category | undefined;

    // Subcategory Actions
    addSubcategory: (name: string, categoryId: string) => Promise<void>;
    deleteSubcategory: (id: string) => Promise<void>;
}

// Helper to convert mock CATEGORIES to Category interface
const MOCK_CATEGORIES: Category[] = CATEGORIES.map(cat => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    imagePath: cat.image,
    isVisibleHome: true,
    subcategories: cat.subcategories.map(sub => ({
        id: `${cat.id}-${sub.toLowerCase()}`,
        categoryId: cat.id,
        name: sub,
        slug: sub.toLowerCase().replace(/\s+/g, '-')
    }))
}));

export const useCategoryStore = create<CategoryState>((set, get) => ({
    categories: [],
    loading: false,
    error: null,

    fetchCategories: async () => {
        const { loading } = get();
        if (loading) return;                    // Only block if actively loading

        set({ loading: true, error: null });
        try {
            const data = await categoriesApi.getCategories();
            set({ categories: data, loading: false });
        } catch (error) {
            console.error('Category API Fetch failed:', error);
            set({ error: (error as Error).message, loading: false });
        }
    },

    /**
     * Add a new category
     */
    addCategory: async (category) => {
        set({ loading: true });
        try {
            await categoriesApi.createCategory(category);
            const categories = await categoriesApi.getCategories();
            set({ categories, loading: false });
            toast.success('Category added successfully!');
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            console.error('Failed to add category:', error);
            toast.error(`Failed to add category: ${message}`);
        }
    },

    /**
     * Update a category
     */
    updateCategory: async (id, updated) => {
        set({ loading: true });
        try {
            await categoriesApi.updateCategory(id, updated);
            const categories = await categoriesApi.getCategories();
            set({ categories, loading: false });
            toast.success('Category updated successfully!');
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            console.error('Failed to update category:', error);
            toast.error(`Update failed: ${message}`);
        }
    },

    /**
     * Delete a category
     */
    deleteCategory: async (id) => {
        set({ loading: true });
        try {
            await categoriesApi.deleteCategory(id);
            const categories = await categoriesApi.getCategories();
            set({ categories, loading: false });
            toast.success('Category deleted!');
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            console.error('Failed to delete category:', error);
            toast.error(`Delete failed: ${message}`);
        }
    },

    /**
     * Get category by slug (synchronous helper)
     */
    getCategoryBySlug: (slug) => {
        return get().categories.find((c) => c.slug === slug);
    },

    /**
     * Add a subcategory
     */
    addSubcategory: async (name, categoryId) => {
        set({ loading: true });
        try {
            await categoriesApi.addSubcategory(name, categoryId);
            const categories = await categoriesApi.getCategories();
            set({ categories, loading: false });
            toast.success('Subcategory added!');
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            console.error('Failed to add subcategory:', error);
            toast.error(`Failed to add subcategory: ${message}`);
        }
    },

    /**
     * Delete a subcategory
     */
    deleteSubcategory: async (id) => {
        set({ loading: true });
        try {
            await categoriesApi.deleteSubcategory(id);
            const categories = await categoriesApi.getCategories();
            set({ categories, loading: false });
            toast.success('Subcategory deleted!');
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            console.error('Failed to delete subcategory:', error);
            toast.error('Failed to delete subcategory');
        }
    }
}));
