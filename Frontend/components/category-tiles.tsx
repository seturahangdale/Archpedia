"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useCategoryStore } from "@/store/category-store";
import { useSettingsStore } from "@/store/settings-store";
import { ArrowUpRight } from "lucide-react";
import { getImageUrl } from "@/lib/api/config";

export function CategoryTiles() {
  const { categories, fetchCategories } = useCategoryStore();
  const { settings, fetchSettings } = useSettingsStore();
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(0);
  const autoRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchCategories();
    fetchSettings();
  }, [fetchCategories, fetchSettings]);

  const cats = categories
    .filter((c) => c.isVisibleHome !== false)
    .slice(0, settings?.homeCategoriesLimit || 8);

  const startAuto = (cats: any[]) => {
    if (autoRef.current) clearInterval(autoRef.current);
    autoRef.current = setInterval(() => {
      setActive((p) => (p + 1) % cats.length);
    }, 3000);
  };

  useEffect(() => {
    if (cats.length > 1) startAuto(cats);
    return () => { if (autoRef.current) clearInterval(autoRef.current); };
  }, [cats.length]);

  if (!mounted || cats.length === 0) return null;

  const current = cats[active];

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 md:px-8">

        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500 mb-3">
            Our Specializations
          </p>
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Explore Every<br />
              <span className="text-slate-300">Design Style</span>
            </h2>
            <p className="hidden md:block text-sm text-slate-400 max-w-xs text-right leading-relaxed">
              From residential villas to commercial landmarks — find the category that matches your vision.
            </p>
          </div>
        </motion.div>

        {/* Main layout */}
        <div className="grid lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_420px] gap-0 rounded-2xl md:rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-2xl shadow-slate-200/50">

          {/* TOP/LEFT: Hero Image */}
          <div className="relative bg-slate-900 overflow-hidden h-[300px] sm:h-[400px] lg:h-auto lg:min-h-[520px]">
            <AnimatePresence mode="wait">
              <motion.img
                key={current.id}
                src={getImageUrl(current.imagePath)}
                alt={current.name}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </AnimatePresence>

            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`info-${current.id}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.5 }}
                >
                  <p className="text-amber-400 text-[9px] font-black uppercase tracking-[0.3em] mb-2 opacity-80 font-inter">
                    {active + 1} of {cats.length} Specializations
                  </p>
                  <h3 className="text-2xl md:text-5xl font-extrabold text-white uppercase tracking-tight leading-none mb-4 font-outfit">
                    {current.name}
                  </h3>
                  <Link
                    href={`/category/${current.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 font-black text-[10px] uppercase tracking-widest rounded-full hover:bg-gold-500 hover:text-white transition-all duration-300 group shadow-lg"
                  >
                    View Gallery
                    <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* BOTTOM/RIGHT: Responsive Category Navigation */}
          <div className="bg-slate-50 lg:bg-white flex lg:flex-col overflow-x-auto lg:overflow-x-visible no-scrollbar scroll-smooth min-w-0 w-full">
            {cats.map((cat, i) => {
              const isActive = i === active;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActive(i);
                    startAuto(cats);
                  }}
                  className={`flex-none lg:w-full text-center lg:text-left px-5 py-4 lg:px-6 lg:py-5 flex flex-col lg:flex-row items-center gap-2 lg:gap-4 transition-all duration-300 group relative border-b-2 lg:border-b-0 lg:border-l-4 ${isActive
                    ? "bg-slate-900 border-gold-500"
                    : "hover:bg-white border-transparent"
                    }`}
                >
                  {/* Thumb */}
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all duration-500 ${isActive ? "border-gold-500/50 scale-105" : "border-transparent grayscale opacity-50"
                    }`}>
                    <img
                      src={getImageUrl(cat.imagePath)}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Text */}
                  <div className="flex flex-col items-center lg:items-start min-w-0">
                    <p className={`text-[10px] md:text-xs font-black uppercase tracking-wider transition-colors duration-300 whitespace-nowrap ${isActive ? "text-white" : "text-slate-500 group-hover:text-slate-900"
                      }`}>
                      {cat.name}
                    </p>
                    <span className={`hidden lg:block text-[9px] font-bold opacity-40 uppercase ${isActive ? "text-white" : "text-slate-900"}`}>
                      {(cat as any).projectCount || 0} Modules
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
