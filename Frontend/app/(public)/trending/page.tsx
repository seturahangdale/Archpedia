'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Flame, TrendingUp, Eye, ArrowRight, Star, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Project } from '@/types'
import { getTrendingProjects } from '@/lib/api/projects'
import { getImageUrl } from '@/lib/api/config'

/* ── deterministic helpers (no hydration mismatch) ── */
const seed = (n: number) => ((Math.sin(n * 9301 + 49297) * 233280) % 1 + 1) % 1
const trendPct = (i: number) => `+${Math.floor(seed(i) * 38 + 15)}%`
const trendViews = (i: number) => `${(seed(i + 99) * 12 + 2).toFixed(1)}k`

/* ── Rank Badge ── */
function RankBadge({ rank }: { rank: number }) {
  const cls =
    rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-midnight-950 shadow-[0_0_12px_rgba(245,158,11,0.5)]' :
      rank === 2 ? 'bg-gradient-to-br from-slate-300 to-slate-500 text-midnight-950' :
        rank === 3 ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white' :
          'bg-midnight-950/80 text-white'
  return (
    <div className={`w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center text-[10px] md:text-xs font-black shrink-0 ${cls}`}>
      {rank}
    </div>
  )
}

/* ══════════════════════════════════════════
   PROJECT CARD — uniform size for all ranks
   Optimized for 2-column mobile grid
   ══════════════════════════════════════════ */
function ProjectCard({ project, rank }: { project: Project; rank: number }) {
  const [hov, setHov] = useState(false)

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: (rank - 1) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="bg-white rounded-xl md:rounded-2xl overflow-hidden flex flex-col border border-slate-100 transition-all duration-400 cursor-pointer h-full"
      style={{
        boxShadow: hov ? '0 16px 40px rgba(0,0,0,0.1)' : '0 2px 12px rgba(0,0,0,0.04)',
        transform: hov ? 'translateY(-4px)' : 'translateY(0)',
      }}
    >
      {/* ── Image ── */}
      <div className="relative overflow-hidden h-[140px] md:h-[220px]">
        <motion.img
          src={getImageUrl(project.imagePath || project.images?.main)}
          alt={project.title}
          animate={{ scale: hov ? 1.07 : 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full object-cover"
        />
        {/* dark overlay on hover */}
        <div
          className="absolute inset-0 bg-midnight-950 transition-opacity duration-500"
          style={{ opacity: hov ? 0.15 : 0 }}
        />

        {/* Top-left: rank + trend pill */}
        <div className="absolute top-2 left-2 md:top-4 md:left-4 flex items-center gap-1.5 md:gap-2 z-10">
          <RankBadge rank={rank} />
          <div className="flex items-center gap-1 md:gap-1.5 bg-gold-500 rounded-full px-1.5 py-0.5 md:px-2.5 md:py-1 shadow-[0_2px_10px_rgba(245,158,11,0.4)]">
            <Flame className="w-2 h-2 md:w-2.5 md:h-2.5 text-midnight-950 fill-current" />
            <span className="text-[7px] md:text-[9px] font-black tracking-wider uppercase text-midnight-950">{trendPct(rank - 1)}</span>
          </div>
        </div>

        {/* Top-right: code (hidden on mobile to save space) */}
        {project.code && (
          <div className="absolute top-2 right-2 z-10 bg-midnight-950/70 backdrop-blur-sm rounded-full px-1.5 py-0.5 md:px-2.5 md:py-1 hidden md:block">
            <span className="text-[8px] font-mono text-white/60 tracking-widest">{project.code}</span>
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div className="flex flex-col flex-1 p-3 md:p-5">
        {/* Category + Plot */}
        <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2">
          <span className="text-[7px] md:text-[9px] font-black tracking-[0.2em] uppercase text-gold-600 truncate max-w-[80px] md:max-w-none">{project.category}</span>
          {project.plotSize && (
            <div className="hidden md:flex items-center gap-2">
              <span className="text-slate-200 text-xs">·</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">{project.plotSize}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3
          className="text-xs md:text-lg font-bold uppercase tracking-tight leading-snug line-clamp-2 md:mb-4 transition-colors duration-300 flex-1"
          style={{ color: hov ? '#D97706' : '#0F172A' }}
        >
          {project.title}
        </h3>

        {/* Stats + CTA */}
        <div className="mt-auto flex items-center justify-between pt-2 md:pt-4 border-t border-slate-100">
          {/* Stats */}
          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-1 md:gap-1.5">
              <TrendingUp className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 text-emerald-500" />
              <span className="text-[8px] md:text-[11px] font-black text-emerald-600">{trendPct(rank - 1)}</span>
            </div>
            {/* Views hidden on mobile to avoid overlap */}
            <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
              <Eye className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold">{trendViews(rank - 1)}</span>
            </div>
          </div>

          {/* CTA */}
          <Link
            href={`/projects/${project.id}`}
            className="flex items-center gap-1 md:gap-1.5 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-midnight-950 hover:text-gold-600 transition-colors group/link"
          >
            <span className="hidden md:inline">View</span>
            <div
              className="w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center transition-all duration-300"
              style={{ background: hov ? '#F59E0B' : '#0F172A' }}
            >
              <ArrowRight className="w-2.5 h-2.5 md:w-3 h-3 text-white" />
            </div>
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

/* ══════════════════════════════════════════
   PAGE
══════════════════════════════════════════ */
export default function TrendingPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTrendingProjects()
      .then(setProjects)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="min-h-screen pt-16 lg:pt-28" style={{ background: '#F0EDE8' }}>

      {/* ── Compact dark header band ── */}
      <div className="bg-midnight-950">
        <div className="container mx-auto px-6 md:px-12 py-5 flex items-center justify-between gap-4 flex-wrap">
          {/* Left: icon + title */}
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 bg-gold-500 rounded-xl flex items-center justify-center shadow-[0_4px_14px_rgba(245,158,11,0.4)] shrink-0">
              <Flame className="w-4.5 h-4.5 text-midnight-950 fill-current" />
            </div>
            <div>
              <div className="text-[8px] tracking-[0.45em] font-black uppercase text-gold-500/60 mb-0.5">Live Feed</div>
              <h1 className="text-xl md:text-2xl font-black uppercase text-white tracking-tight leading-none">
                Trending <span className="text-gold-500">Projects</span>
              </h1>
            </div>
          </div>

          {/* Right: live count + breadcrumb */}
          <div className="flex items-center gap-4 flex-wrap">
            {!loading && (
              <div className="flex items-center gap-2 bg-white/6 border border-white/10 rounded-full px-3.5 py-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-gold-500 animate-pulse" />
                <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">
                  {projects.length} Project{projects.length !== 1 ? 's' : ''} Live
                </span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-white/25 uppercase">
              <Link href="/" className="hover:text-gold-500 transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white/50">Trending</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content Area ── */}
      <div className="container mx-auto px-6 md:px-12 py-8">

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-36 gap-5">
            <div className="relative w-14 h-14">
              <div className="absolute inset-0 rounded-full border-[3px] border-gold-200 border-t-gold-500 animate-spin" />
              <Flame className="absolute inset-0 m-auto w-5 h-5 text-gold-500 fill-gold-500" />
            </div>
            <span className="text-[10px] font-black tracking-[0.4em] uppercase text-slate-400">
              Loading Projects…
            </span>
          </div>
        )}

        {/* Empty state */}
        {!loading && projects.length === 0 && (
          <div className="border-2 border-dashed border-slate-200 rounded-2xl py-20 text-center bg-white">
            <Star className="w-9 h-9 text-slate-200 mx-auto mb-4" />
            <h2 className="text-xl font-black uppercase text-midnight-950 mb-2">No Trending Projects Yet</h2>
            <p className="text-slate-400 text-sm mb-7">Mark projects as trending from the admin panel.</p>
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gold-600 hover:text-gold-500">
              Go to Home <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Uniform 3-column grid — works for any number of projects */}
        {!loading && projects.length > 0 && (
          <motion.div
            initial="hidden"
            animate="show"
            className="space-y-8"
          >
            {/* Section label */}
            <div className="flex items-center gap-4">
              <span className="text-[9px] font-black tracking-[0.4em] uppercase text-slate-400">
                Top Picks · {projects.length} projects
              </span>
              <div className="flex-1 h-px bg-slate-300/60" />
            </div>

            {/* THE GRID */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
              {projects.map((project, i) => (
                <ProjectCard key={project.id} project={project} rank={i + 1} />
              ))}
            </div>

            {/* Bottom CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-300/50 mt-4">
              <p className="text-sm text-slate-500 font-medium">
                Discover even more architectural blueprints
              </p>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 bg-midnight-950 text-white rounded-xl px-6 py-3 text-xs font-black uppercase tracking-widest hover:bg-gold-500 hover:text-midnight-950 transition-all duration-300 shadow-md"
              >
                Browse All Projects <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  )
}
