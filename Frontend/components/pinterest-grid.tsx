"use client";

import { motion } from "framer-motion";
import { ProjectCard } from "./project-card";
import { Project } from "@/types";
import { Loader2 } from "lucide-react";

interface PinterestGridProps {
  projects: Project[];
  title?: string;
  description?: string;
  hasMore?: boolean;
  onLoadMore?: () => void;
  loading?: boolean;
}

export function PinterestGrid({ projects, title, description, hasMore, onLoadMore, loading }: PinterestGridProps) {
  return (
    <section
      className="py-20 md:py-28 relative overflow-hidden"
      style={{
        backgroundColor: '#f7f4ef',
        backgroundImage: `
          linear-gradient(rgba(0,0,0,0.045) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,0,0,0.045) 1px, transparent 1px)
        `,
        backgroundSize: '32px 32px',
      }}
    >
      {/* Vignette edges for depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.06) 100%)',
        }}
      />


      <div className="container mx-auto px-4 relative z-10">
        {title && (
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-left mb-16 md:mb-20 border-l-4 border-gold-500 pl-6 md:pl-8"
          >
            <h2 className="text-3xl sm:text-4xl md:text-6xl font-black mb-6 text-midnight-950 font-outfit tracking-tighter uppercase leading-[1.1]">
              {title.split(' ')[0]} <span className="heading-gold">{title.split(' ').slice(1).join(' ')}</span>
            </h2>
            {description && (
              <p className="text-xl text-midnight-600 max-w-2xl font-semibold opacity-70">
                {description}
              </p>
            )}
          </motion.div>
        )}

        <motion.div
          className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-10"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3
              }
            }
          }}
        >
          {projects.length > 0 ? (
            projects.map((project) => (
              <motion.div
                key={project.id}
                variants={{
                  hidden: { opacity: 0, y: 30, scale: 0.95 },
                  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 100, damping: 20 } }
                }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/50 backdrop-blur-sm border border-gold-500/20 rounded-3xl p-12 inline-block"
              >
                <div className="text-4xl mb-4">🔍</div>
                <h3 className="text-2xl font-bold text-midnight-950 mb-2">No Projects Found</h3>
                <p className="text-midnight-500 max-w-sm mx-auto">
                  We haven't uploaded any designs to this specialized archive yet. Check back soon for premium architectural blueprints.
                </p>
              </motion.div>
            </div>
          )}
        </motion.div>

        {/* Load More Button */}
        {hasMore && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20 text-center"
          >
            <button
              onClick={onLoadMore}
              disabled={loading}
              className="group relative px-12 py-5 bg-midnight-950 text-white rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-glow hover:shadow-gold-500/20 disabled:opacity-50 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gold-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              <span className="relative z-10 flex items-center justify-center gap-3 group-hover:text-midnight-950 transition-colors">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {loading ? 'Fetching More...' : 'Load More Designs'}
              </span>
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
