"use client";

import { PinterestGrid } from "@/components/pinterest-grid";
import { Category, Project } from "@/types";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { useProjectStore } from "@/store/project-store";

interface CategoryClientProps {
    category?: Category;
    initialProjects: Project[];
    title: string;
    activeSub?: string;
}

export function CategoryClient({ category, initialProjects, title, activeSub }: CategoryClientProps) {
    const { projects, loading, hasMore, currentPage, fetchProjectsByCategory, fetchProjects } = useProjectStore();

    // Initialize projects on mount if empty or category changes
    useEffect(() => {
        // We can't easily sync server projects with store without potential flashes,
        // but for now we'll trigger a fetch to synchronize pagination state.
        if (category) {
            fetchProjectsByCategory(category.name, 1, false);
        } else {
            fetchProjects(1, false);
        }
    }, [category?.name, fetchProjectsByCategory, fetchProjects]);

    const handleLoadMore = () => {
        if (category) {
            fetchProjectsByCategory(category.name, currentPage + 1, true);
        } else {
            fetchProjects(currentPage + 1, true);
        }
    };

    // Use projects from store if they exist, otherwise fallback to server projects for initial render
    const displayProjects = projects.length > 0 ? projects : initialProjects;

    return (
        <div className="min-h-screen bg-background">
            {/* Subcategory Filter Bar */}
            {category && category.subcategories && category.subcategories.length > 0 && (
                <div className="sticky top-[80px] z-40 bg-white/80 backdrop-blur-md border-b border-gold-500/10 py-4 shadow-sm">
                    <div className="container mx-auto px-4 overflow-x-auto no-scrollbar flex items-center gap-4">
                        <Link
                            href={`/category/${category.slug}`}
                            className={`px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wider transition-all border ${!activeSub
                                ? "bg-gold-500 text-white border-gold-500 shadow-md shadow-gold-500/20"
                                : "bg-white text-midnight-600 border-midnight-100 hover:border-gold-300 hover:text-gold-600"
                                }`}
                        >
                            All Designs
                        </Link>
                        {category.subcategories.map((sub) => (
                            <Link
                                key={sub.id}
                                href={`/category/${category.slug}/${sub.slug}`}
                                className={`px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap border ${activeSub === sub.slug
                                    ? "bg-gold-500 text-white border-gold-500 shadow-md shadow-gold-500/20"
                                    : "bg-white text-midnight-600 border-midnight-100 hover:border-gold-300 hover:text-gold-600"
                                    }`}
                            >
                                {sub.name}
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <div className={`py-12 ${category && category.subcategories?.length > 0 ? "pt-32 md:pt-40" : "pt-8"}`}>
                <PinterestGrid
                    projects={displayProjects}
                    title={`${title.replace(/Residenital/i, 'Residential')} Projects`}
                    description={category?.description || `Explore our premium collection of ${title.replace(/Residenital/i, 'Residential')} designs.`}
                    hasMore={hasMore}
                    onLoadMore={handleLoadMore}
                    loading={loading}
                />
            </div>
        </div>
    );
}
