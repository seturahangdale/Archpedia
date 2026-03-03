"use client";

import { motion } from "framer-motion";
import { Bookmark, BadgeCheck, Eye } from "lucide-react";
import { Project } from "@/types";
import Link from "next/link";
import NextImage from "next/image";
import { getImageUrl } from "@/lib/api/config";
import { useSavedStore } from "@/store/saved-store";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { toggleSaved, isSaved } = useSavedStore();
  const saved = isSaved(project.id);

  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaved(project);
  };

  const floors = (project.floors ?? 1) - 1 || 0;
  const category = project.category
    .replace(/Residenital/i, "Residential")
    .replace(/Residential/i, "Residential");

  return (
    <Link href={`/projects/${project.id}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        whileHover={{ y: -6 }}
        className="relative group bg-white rounded-2xl md:rounded-3xl overflow-hidden border border-slate-200/60 shadow-sm hover:shadow-xl transition-all duration-400 flex flex-col h-full"
      >
        {/* ── Image Block: Fixed & Clean ── */}
        <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
          <NextImage
            src={getImageUrl(project.imagePath || project.images?.main)}
            alt={project.title}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />

          {/* Subtle Grade Badge */}
          <div className="absolute bottom-3 left-3 flex gap-1.5 z-10 scale-90 origin-left">
            <span className="bg-white/90 backdrop-blur-sm text-midnight-950 px-2 py-1 rounded text-[8px] font-black uppercase tracking-tighter shadow-sm">
              G+{floors} LEVELS
            </span>
          </div>

          {/* Hover Action Overlay */}
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
            <div className="bg-gold-500 text-midnight-950 px-5 py-2.5 rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl translate-y-4 group-hover:translate-y-0 transition-transform">
              Explore Design
            </div>
          </div>
        </div>

        {/* ── Content Block: Minimalist Studio Style ── */}
        <div className="p-4 md:p-5 flex-1 flex flex-col bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] md:text-[10px] font-black text-gold-600 uppercase tracking-[0.2em] truncate max-w-[80%]">
              {category}
            </span>
            <button
              onClick={handleSaveClick}
              className={`transition-all duration-300 ${saved ? "text-red-500 scale-110" : "text-slate-300 hover:text-red-400"}`}
            >
              <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>

          <h3 className="line-clamp-1 text-sm md:text-lg font-bold text-midnight-950 uppercase tracking-tight font-outfit mb-3">
            {project.title}
          </h3>

          <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between group/more">
            <div className="flex items-center gap-1.5 opacity-60">
              <BadgeCheck className="w-3.5 h-3.5 text-blue-500" fill="#3b82f6" strokeWidth={0} />
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Premium Grade</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover/more:bg-gold-500/10 group-hover/more:text-gold-600 transition-all">
              <Eye className="w-3.5 h-3.5 text-slate-300 group-hover/more:text-gold-500" />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
