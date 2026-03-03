import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as settingsApi from '@/lib/api/settings';
import { SiteSettings } from '@/lib/api/settings';
import toast from 'react-hot-toast';

interface SettingsState {
    settings: SiteSettings;
    loading: boolean;
    error: string | null;

    // Actions
    fetchSettings: () => Promise<void>;
    updateSettings: (settings: SiteSettings) => Promise<void>;
}

const defaultSettings: SiteSettings = {
    siteName: 'Indian Archpedia',
    siteLogo: '/logo.png',
    contactEmail: 'support@indianarchpedia.com',
    contactPhone: '+91 98765 43210',
    address: 'Architecture Hub, BKC, Mumbai, Maharashtra 400051',
    footerText: 'Build your dream home with professional architectural precision.',
    featuredProjectsLimit: 4,
    homeCategoriesLimit: 4
};

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            settings: defaultSettings,
            loading: false,
            error: null,

            fetchSettings: async () => {
                set({ loading: true, error: null });
                try {
                    const settings = await settingsApi.getSettings();
                    set({ settings, loading: false });
                } catch (error) {
                    // Fail gracefully to defaults if API is down
                    console.error('Failed to fetch settings:', error);
                    set({ loading: false });
                }
            },

            updateSettings: async (newSettings) => {
                set({ loading: true, error: null });
                try {
                    const updated = await settingsApi.updateSettings(newSettings);
                    set({ settings: updated, loading: false });
                    toast.success('Site settings updated!');
                } catch (error) {
                    const message = (error as Error).message;
                    set({ error: message, loading: false });
                    toast.error(`Update failed: ${message}`);
                    throw error;
                }
            },
        }),
        {
            name: 'site-settings-storage',
        }
    )
);
