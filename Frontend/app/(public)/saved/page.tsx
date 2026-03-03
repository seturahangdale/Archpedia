"use client";

import { Variants, motion } from "framer-motion";
import { Heart, Archive, Shield, Database, LayoutGrid, Search } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { useSavedStore } from "@/store/saved-store";
import Link from "next/link";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8, rotateX: 20 },
  show: {
    opacity: 1,
    scale: 1,
    rotateX: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 }
  }
};

export default function SavedPage() {
  const { savedProjects } = useSavedStore();

  return (
    <div className="min-h-screen bg-drafting-paper py-20 relative overflow-hidden">
      {/* Decorative Structural Grid Lines */}
      <div className="absolute top-0 right-0 w-[1px] h-full bg-gold-500/5 pointer-events-none" />
      <div className="absolute top-0 left-0 w-[1px] h-full bg-gold-500/5 pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Cinematic Technical HUD Header */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-16 border-l-8 border-gold-500 pl-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-gold-600" />
            </div>
            <span className="technical-label text-gold-600 font-bold">Personal Vault / v4.2</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-midnight-950 font-outfit tracking-tighter uppercase leading-[0.85]">
            Private <span className="text-gold-500">Archive</span>
          </h1>
          <p className="text-xl text-midnight-500 mt-6 max-w-xl font-medium opacity-70">
            Secure local repository of your curated architectural selections. Sync offline for studio access.
          </p>
        </motion.div>

        {savedProjects.length > 0 ? (
          <>
            {/* Items Registry Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-12 flex flex-wrap items-center justify-between gap-6 border-y border-midnight-100/50 py-6"
            >
              <div className="flex gap-10">
                <div>
                  <div className="text-2xl font-black text-midnight-950 font-outfit">{savedProjects.length}</div>
                  <div className="technical-label opacity-50">Stored Units</div>
                </div>
                <div className="border-l border-midnight-100 pl-10">
                  <div className="text-2xl font-black text-gold-600 font-outfit">Active</div>
                  <div className="technical-label opacity-50">Vault Status</div>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/50 backdrop-blur-md px-4 py-2 rounded-lg border border-midnight-100 focus-within:border-gold-500 transition-colors">
                <Search className="w-4 h-4 text-midnight-400" />
                <input
                  type="text"
                  placeholder="Search Personal Archive..."
                  className="bg-transparent border-none outline-none font-mono text-[10px] uppercase tracking-widest w-48 text-midnight-950"
                />
              </div>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 perspective-container"
            >
              {savedProjects.map((project, index) => {
                const vaultID = `PV-${(index + 1).toString().padStart(2, '0')}`;

                return (
                  <motion.div
                    key={project.id}
                    variants={itemVariants}
                    className="relative group"
                  >
                    {/* Vault Technical ID Tag */}
                    <div className="absolute -top-3 -right-3 z-30 opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100">
                      <span className="bg-gold-500 text-white text-[8px] font-mono font-bold px-3 py-1 tracking-[0.2em] shadow-lg">
                        {vaultID}
                      </span>
                    </div>

                    <div className="relative border border-midnight-100/30 rounded-2xl overflow-hidden transition-all duration-700 hover:shadow-gold-volume hover:border-gold-500/20">
                      <ProjectCard project={project} />

                      {/* Scanner Beam Reveal on Hover */}
                      <div className="scanner-line opacity-0 group-hover:animate-scanner" />

                      {/* technical overlay for saved items */}
                      <div className="absolute top-4 left-4 z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="bg-white/90 backdrop-blur-md px-2 py-1 rounded border border-midnight-100">
                          <span className="text-[7px] font-mono font-bold text-midnight-600 tracking-widest uppercase">
                            Unit Saved / 2024
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-32 bg-white rounded-3xl border border-dashed border-midnight-200"
          >
            <div className="relative inline-block mb-10">
              <Archive className="w-24 h-24 text-midnight-100 mx-auto" />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gold-500 flex items-center justify-center shadow-lg"
              >
                <Database className="w-4 h-4 text-white" />
              </motion.div>
            </div>

            <p className="text-4xl font-black text-midnight-950 font-outfit uppercase tracking-tighter mb-4">
              Vault <span className="text-gold-500">Empty</span>
            </p>
            <p className="text-lg text-midnight-500 max-w-sm mx-auto font-medium opacity-60 mb-10">
              Your private repository has no stored modules. Explore the archives to begin curation.
            </p>
            <Link
              href="/explore"
              className="bg-midnight-950 text-white px-10 py-4 text-xs font-black uppercase tracking-widest rounded-lg hover:bg-gold-600 transition-all shadow-xl hover:shadow-gold-500/20 inline-flex items-center gap-3"
            >
              Explore Archives <LayoutGrid className="w-4 h-4" />
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
