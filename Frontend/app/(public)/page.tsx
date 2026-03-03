'use client';

import { useState, useEffect } from 'react';
import { HeroSlider } from "@/components/hero-slider";
import { CategoryTiles } from "@/components/category-tiles";
import { PinterestGrid } from "@/components/pinterest-grid";
import { MostLovedPlans } from "@/components/most-loved-plans";
import { HowItWorks } from "@/components/how-it-works";
import { useProjectStore } from '@/store/project-store';
import { useSettingsStore } from '@/store/settings-store';

export default function Home() {
  const { getVisibleProjects } = useProjectStore();
  const { settings, fetchSettings } = useSettingsStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchSettings();
  }, [fetchSettings]);

  if (!mounted) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400">Loading experience...</div>
      </main>
    );
  }

  // Enforce dynamic limit from settings (default 4)
  const limit = settings?.featuredProjectsLimit || 4;
  const projects = getVisibleProjects();

  // Fallback: If no featured projects, show latest visible projects
  let featuredProjects = projects.filter(p => p.isFeatured !== false).slice(0, limit);
  if (featuredProjects.length === 0) {
    featuredProjects = projects.slice(0, limit);
  }

  return (
    <main className="overflow-x-hidden">
      <HeroSlider />
      <PinterestGrid
        projects={featuredProjects}
        title="Featured Projects"
        description="Handpicked designs from our premium collection"
      />
      <CategoryTiles />
      <MostLovedPlans />
      <HowItWorks />
    </main>
  );
}
