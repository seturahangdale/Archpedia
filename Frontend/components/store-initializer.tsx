/**
 * Store Initializer
 * 
 * This component initializes all stores on app mount.
 * Required for backend-ready architecture where stores fetch data via API.
 * 
 * Usage: Place in root layout to ensure data is loaded before rendering.
 */

'use client';

import { useEffect } from 'react';
import { useProjectStore } from '@/store/project-store';
import { useCategoryStore } from '@/store/category-store';
import { useSettingsStore } from '@/store/settings-store';

export function StoreInitializer() {
    const fetchProjects = useProjectStore((state) => state.fetchProjects);
    const fetchCategories = useCategoryStore((state) => state.fetchCategories);
    const fetchSettings = useSettingsStore((state) => state.fetchSettings);

    useEffect(() => {
        // Initialize stores on app mount
        fetchProjects();
        fetchCategories();
        fetchSettings();
    }, [fetchProjects, fetchCategories, fetchSettings]);

    return null; // This component doesn't render anything
}
