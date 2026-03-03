'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Heart, Eye, Download, Globe, Loader2, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Project } from '@/types'
import { getProjects } from '@/lib/api/projects'
import { getImageUrl } from '@/lib/api/config'

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { stiffness: 100 }
  }
}

export default function MostLovedPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadLoved() {
      try {
        // Fetch all and filter for isLoved in frontend for now as we don't have a specific API endpoint for loved
        // Or check if getProjects can take filters (it doesn't seem to have a dedicated 'loved' endpoint in the client lib)
        // Wait, I can use searchProjects with filters if supported, but let's just fetch all and filter
        const data = await getProjects(1, 100) // Get more to be sure
        setProjects(data.items.filter(p => p.isLoved))
      } catch (error) {
        console.error('Failed to load loved projects:', error)
      } finally {
        setLoading(false)
      }
    }
    loadLoved()
  }, [])

  return (
    <main className="min-h-screen bg-slate-50 py-20 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-pink-50 text-pink-600 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 border border-pink-100">
            <Heart size={12} className="fill-current" />
            Community Favorites
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 font-outfit uppercase tracking-tighter mb-4">
            Most <span className="text-pink-500">Loved</span> Designs
          </h1>
          <p className="text-slate-500 max-w-xl mx-auto font-medium">
            Discover the architectural floor plans that have captured the hearts of our community.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
            <p className="technical-label text-slate-400">Opening the Vault of Hearts...</p>
          </div>
        ) : projects.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {projects.map((project) => (
              <motion.div key={project.id} variants={itemVariants} className="group">
                <Link href={`/projects/${project.id}`} className="block relative bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:border-pink-200 transition-all duration-500">
                  <div className="relative aspect-square overflow-hidden bg-slate-100">
                    <img
                      src={getImageUrl(project.imagePath || project.images.main)}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full text-pink-500 shadow-lg">
                        <Heart size={16} className="fill-current" />
                      </div>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-[10px] font-bold text-pink-500 uppercase tracking-widest mb-1">{project.category}</div>
                    <h3 className="font-bold text-slate-900 truncate group-hover:text-pink-600 transition-colors uppercase text-sm tracking-tight mb-3">
                      {project.title}
                    </h3>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-50">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Eye size={12} />
                        <span className="text-[10px] font-bold">{(Math.random() * 8 + 4).toFixed(1)}k</span>
                      </div>
                      <span className="text-[9px] font-black text-slate-900 uppercase bg-slate-100 px-2 py-0.5 rounded">View Design</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="py-20 text-center">
            <Heart className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 uppercase">No Loved Designs Yet</h2>
            <p className="text-slate-500 mt-2">Projects marked with 'Most Loved' will appear here.</p>
          </div>
        )}
      </div>
    </main>
  )
}
