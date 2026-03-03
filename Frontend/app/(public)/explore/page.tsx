"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, X, Loader2 } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { useProjectStore } from "@/store/project-store";
import { useCategoryStore } from "@/store/category-store";
import { PLOT_SIZES, FACING_OPTIONS, FLOOR_OPTIONS, STYLE_OPTIONS } from "@/lib/constants";
import { ProjectSearchFilters } from "@/types/search";

function ExploreContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [showFilters, setShowFilters] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchParams.get("keyword") || "");

  const { projects, loading, searchProjects, hasMore, currentPage, totalCount } = useProjectStore();
  const { categories } = useCategoryStore();

  // Extract filters from URL
  const getFiltersFromUrl = useCallback((): ProjectSearchFilters => {
    return {
      keyword: searchParams.get("keyword") || undefined,
      category: searchParams.get("category") || undefined,
      subcategory: searchParams.get("subcategory") || undefined,
      plotSize: searchParams.get("plotSize") || undefined,
      floors: searchParams.get("floors") ? parseInt(searchParams.get("floors")!) : undefined,
      facing: searchParams.get("facing") || undefined,
      style: searchParams.get("style") || undefined,
    };
  }, [searchParams]);

  // Sync state with URL and trigger search
  useEffect(() => {
    const filters = getFiltersFromUrl();
    // Only fetch if keyword/filters change (resetting to page 1)
    searchProjects(filters, false);
    setLocalSearch(filters.keyword || "");
  }, [getFiltersFromUrl, searchProjects]);

  const handleLoadMore = () => {
    const filters = getFiltersFromUrl();
    // Use the next page
    searchProjects({ ...filters, page: currentPage + 1 }, true);
  };

  // Update URL function
  const updateUrl = (newFilters: Partial<ProjectSearchFilters>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === null) {
        params.delete(key);
      } else {
        params.set(key, value.toString());
      }
    });

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleFilterChange = (key: keyof ProjectSearchFilters, value: any) => {
    if (key === 'category') {
      // Clear subcategory if category changes
      updateUrl({ [key]: value, subcategory: undefined });
    } else {
      updateUrl({ [key]: value });
    }
  };

  const clearFilters = () => {
    setLocalSearch("");
    router.push(pathname);
  };

  const selectedCategory = categories.find((c) => c.name === (searchParams.get("category") || ""));

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Page Hero */}
      <div className="relative h-48 bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20" />
        <div className="relative container mx-auto px-4 h-full flex flex-col justify-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-white mb-2 tracking-tight"
          >
            Explore Designs
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-300"
          >
            Search through our professional architectural library
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUrl({ keyword: localSearch });
            }}
            className="relative max-w-2xl group"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search by title, code, or description..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-lg shadow-sm transition-all"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => { setLocalSearch(""); updateUrl({ keyword: undefined }); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded-full"
              >
                <X size={16} className="text-slate-400" />
              </button>
            )}
          </form>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar - Desktop */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900">Filters</h3>
                <button
                  onClick={clearFilters}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 uppercase tracking-wider"
                >
                  Reset
                </button>
              </div>

              <div className="space-y-6">
                {/* Category */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Category</label>
                  <select
                    value={searchParams.get("category") || ""}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subcategory */}
                {selectedCategory && (
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Subcategory</label>
                    <select
                      value={searchParams.get("subcategory") || ""}
                      onChange={(e) => handleFilterChange('subcategory', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
                    >
                      <option value="">All Types</option>
                      {selectedCategory.subcategories.map((sub) => (
                        <option key={sub.id} value={sub.name}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Plot Area */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Plot size</label>
                  <select
                    value={searchParams.get("plotSize") || ""}
                    onChange={(e) => handleFilterChange('plotSize', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
                  >
                    <option value="">Any Size</option>
                    {PLOT_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Floors */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Floors</label>
                  <select
                    value={searchParams.get("floors") || ""}
                    onChange={(e) => handleFilterChange('floors', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
                  >
                    <option value="">Any</option>
                    {FLOOR_OPTIONS.map((floor) => (
                      <option key={floor} value={floor}>
                        {floor} {floor === 1 ? "Floor" : "Floors"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Facing */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Facing</label>
                  <select
                    value={searchParams.get("facing") || ""}
                    onChange={(e) => handleFilterChange('facing', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
                  >
                    <option value="">Any Direction</option>
                    {FACING_OPTIONS.map((facing) => (
                      <option key={facing} value={facing}>
                        {facing}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Style */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Architecture Style</label>
                  <select
                    value={searchParams.get("style") || ""}
                    onChange={(e) => handleFilterChange('style', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
                  >
                    <option value="">All Styles</option>
                    {STYLE_OPTIONS.map((style) => (
                      <option key={style} value={style}>
                        {style}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Projects Results */}
          <div className="flex-1">
            {/* Header / Stats */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">
                  {loading && projects.length === 0 ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" /> Searching...
                    </span>
                  ) : (
                    <>
                      Showing <span className="font-bold text-slate-900">{projects.length}</span> of <span className="font-bold text-slate-900">{totalCount}</span> results
                    </>
                  )}
                </span>
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg bg-white text-sm font-medium hover:bg-slate-50"
              >
                <Filter size={16} />
                Filters
              </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {projects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                  >
                    <ProjectCard project={project} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="px-10 py-4 bg-white border-2 border-slate-900 text-slate-900 rounded-xl font-bold hover:bg-slate-900 hover:text-white transition-all shadow-lg hover:shadow-slate-200 disabled:opacity-50 flex items-center gap-2 mx-auto"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                  Load More Designs
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && projects.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
                  <Search size={32} className="text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">No designs found</h3>
                <p className="text-slate-500 mb-6 max-w-sm mx-auto">
                  We couldn&apos;t find any projects matching your current filters. Try broadening your search.
                </p>
                <button onClick={clearFilters} className="px-6 py-2 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition-colors">
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-medium">Loading search...</p>
        </div>
      </div>
    }>
      <ExploreContent />
    </Suspense>
  );
}
