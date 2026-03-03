'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Star, Eye, Download, Code, Globe, Loader2, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Project } from '@/types'
import { getFeaturedProjects } from '@/lib/api/projects'
import { getImageUrl } from '@/lib/api/config'

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8, rotateY: -15 },
  show: {
    opacity: 1,
    scale: 1,
    rotateY: 0,
    transition: { stiffness: 100, damping: 15 }
  }
}

export default function FeaturedPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadFeatured() {
      try {
        const data = await getFeaturedProjects()
        setProjects(data)
      } catch (error) {
        console.error('Failed to load featured projects:', error)
      } finally {
        setLoading(false)
      }
    }
    loadFeatured()
  }, [])

  return (
    <main className="min-h-screen bg-slate-50 py-20 relative overflow-hidden">
      {/* Decorative Blueprint Background Element */}
      <div className="absolute inset-0 blueprint-grid opacity-5 pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Cinematic Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-100 text-amber-700 rounded-full text-[10px] font-bold uppercase tracking-widest mb-6 border border-amber-200 shadow-sm">
            <Sparkles className="w-3 h-3" />
            Selection Elite / Premier
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 font-outfit tracking-tighter uppercase leading-none mb-6">
            Featured <span className="text-amber-500">Exhibition</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium opacity-80">
            Hand-picked architectural masterpieces selected for their exceptional design, structural integrity, and spatial innovation.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
            <p className="technical-label text-slate-400">Loading Elite Selection...</p>
          </div>
        ) : projects.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12"
          >
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                variants={itemVariants}
                className="group relative"
              >
                <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100 transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-amber-500/10 group-hover:-translate-y-2">
                  {/* Image Area */}
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={getImageUrl(project.imagePath || project.images.main)}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                    {/* Badge */}
                    <div className="absolute top-4 left-4">
                      <div className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-slate-800 shadow-sm border border-white/20 flex items-center gap-1.5 uppercase tracking-wide">
                        <Star className="w-3 h-3 text-amber-500 fill-current" />
                        Elite
                      </div>
                    </div>

                    {/* Bottom Info Ribbon */}
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="flex items-center justify-between text-white/90">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-mono font-bold">{(Math.random() * 5 + 2).toFixed(1)}k</span>
                          </div>
                          <div className="h-3 w-px bg-white/20" />
                          <div className="text-[10px] font-bold uppercase tracking-widest">{project.category}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="p-8">
                    <h3 className="text-2xl font-black text-slate-900 font-outfit uppercase tracking-tighter mb-4 group-hover:text-amber-600 transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-500 mb-8 line-clamp-2 h-10 font-medium leading-relaxed">
                      {project.description || 'A masterpiece of contemporary architecture, blending functionality with aesthetic brilliance.'}
                    </p>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/projects/${project.id}`}
                        className="flex-grow bg-slate-900 text-white text-center py-4 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-amber-600 transition-all shadow-lg hover:shadow-amber-500/20"
                      >
                        Explore Details
                      </Link>
                      <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:bg-amber-50 hover:text-amber-600 transition-all border border-slate-100">
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="py-32 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200 shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-8 h-8 text-slate-300" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 font-outfit uppercase mb-4">No Elite Projects Picked</h2>
            <p className="text-slate-500 font-medium">Add featured tags to your projects in the admin panel.</p>
            <Link href="/" className="inline-block mt-8 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 border-b-2 border-slate-200 pb-1">Return Home</Link>
          </div>
        )}

        {/* Technical Registry Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="mt-32 pt-10 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-8"
        >
          <div className="flex items-center gap-4">
            <Globe className="w-5 h-5 text-amber-500" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Vault Version 1.0.4 / Selected Masterpieces</p>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <div className="text-2xl font-black text-slate-900 font-outfit uppercase">{projects.length || 0}</div>
              <div className="text-[8px] font-bold uppercase tracking-tighter text-slate-400">Active Records</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-slate-900 font-outfit uppercase">Top 1%</div>
              <div className="text-[8px] font-bold uppercase tracking-tighter text-slate-400">Selection Rate</div>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
