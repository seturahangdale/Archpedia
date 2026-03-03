'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Flame, Search, Eye, Phone, Package, FileCheck, Download, Users, Headphones, ArrowRight, ChevronRight } from 'lucide-react'

/* ── deterministic helpers (no hydration mismatch) ── */
const seed = (n: number) => ((Math.sin(n * 9301 + 49297) * 233280) % 1 + 1) % 1
const trendPct = (i: number) => `+${Math.floor(seed(i) * 38 + 15)}%`

/* ── Step Card (uniform size) ── */
function StepCard({ step, index }: { step: any; index: number }) {
  const Icon = step.icon
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white rounded-2xl overflow-hidden flex flex-col border border-slate-100 hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer"
    >
      {/* Icon area */}
      <div className="relative bg-primary/10 flex items-center justify-center" style={{ height: 140 }}>
        <Icon className="w-12 h-12 text-primary" />
        <div className="absolute -bottom-4 left-4 w-10 h-10 bg-royal-blue-900 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
          {step.id}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col">
        <h3 className="text-lg font-black uppercase text-midnight-950 mb-2 line-clamp-1">{step.title}</h3>
        <p className="text-sm text-slate-600 mb-3 line-clamp-2">{step.description}</p>
        <ul className="flex-1 space-y-1 mb-4">
          {step.details.map((d: string, i: number) => (
            <li key={i} className="flex items-center gap-2 text-sm text-slate-500">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <span>{d}</span>
            </li>
          ))}
        </ul>
        <Link
          href="#"
          className="inline-flex items-center gap-1 text-primary font-black uppercase text-sm hover:underline"
        >
          Learn More <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.article>
  )
}

/* ── Benefit Card (small) ── */
function BenefitCard({ benefit }: { benefit: any }) {
  const Icon = benefit.icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center p-5 bg-white rounded-xl border border-slate-100 hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] transition-all"
    >
      <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
        <Icon className="w-8 h-8 text-primary" />
      </div>
      <h4 className="text-base font-black uppercase text-midnight-950 mb-2">{benefit.title}</h4>
      <p className="text-sm text-slate-600">{benefit.description}</p>
    </motion.div>
  )
}

/* ── Data (steps & benefits) ── */
const steps = [
  {
    id: 1,
    icon: Search,
    title: 'Browse Designs',
    description: 'Explore 1000+ professional architectural designs across categories.',
    details: ['Filter by plot size, floors, facing direction', 'Search by project code or keywords', 'View detailed specifications'],
  },
  {
    id: 2,
    icon: Eye,
    title: 'Preview Demo',
    description: 'View 100 demo projects with floor plans, 3D elevations, and interiors.',
    details: ['High‑resolution images', 'Multiple view tabs', 'Project specifications'],
  },
  {
    id: 3,
    icon: Phone,
    title: 'Contact / Order',
    description: 'Choose a pack and reach out via WhatsApp, call or form to place your order.',
    details: ['Instant WhatsApp support', 'Phone consultation', 'Online order form'],
  },
  {
    id: 4,
    icon: Package,
    title: 'Receive Pen Drive',
    description: 'All projects delivered on a 32GB pen drive, courier paid by us.',
    details: ['Secure packaging', '3‑5 business days delivery', 'Track your order'],
  },
  {
    id: 5,
    icon: FileCheck,
    title: 'Use Editable Files',
    description: 'Access AutoCAD, 3D models, PDFs with lifetime use rights.',
    details: ['Editable .dwg files', '3D Max files', 'High‑resolution PDFs', 'Lifetime usage rights'],
  },
]

const benefits = [
  { icon: Download, title: 'Instant Access', description: 'Start immediately with our online preview system' },
  { icon: Users, title: 'Professional Quality', description: 'Designs created by experienced architects' },
  { icon: Headphones, title: 'Dedicated Support', description: 'Expert assistance throughout your journey' },
]

export default function HowItWorksPage() {
  return (
    <main className="min-h-screen pt-16 lg:pt-28" style={{ background: '#F0EDE8' }}>
      {/* ── Compact dark header band ── */}
      <div className="bg-midnight-950">
        <div className="container mx-auto px-6 md:px-12 py-5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 bg-gold-500 rounded-xl flex items-center justify-center shadow-[0_4px_14px_rgba(245,158,11,0.4)]">
              <Flame className="w-4.5 h-4.5 text-midnight-950 fill-current" />
            </div>
            <div>
              <div className="text-[8px] tracking-[0.45em] font-black uppercase text-gold-500/60 mb-0.5">Live Feed</div>
              <h1 className="text-xl md:text-2xl font-black uppercase text-white tracking-tight">
                How It <span className="text-gold-500">Works</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-4 flex-wrap text-white/70 text-sm uppercase">
            <Link href="/" className="hover:text-gold-500 transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span>How It Works</span>
          </div>
        </div>
      </div>

      {/* ── Steps Grid ── */}
      <div className="container mx-auto px-6 md:px-12 py-12">
        <div className="mb-8 flex items-center gap-4">
          <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Process</span>
          <div className="flex-1 h-px bg-slate-300/50" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <StepCard key={s.id} step={s} index={i} />
          ))}
        </div>
      </div>

      {/* ── Benefits Section ── */}
      <div className="container mx-auto px-6 md:px-12 py-8">
        <div className="mb-8 flex items-center gap-4">
          <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Why Choose Us</span>
          <div className="flex-1 h-px bg-slate-300/50" />
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {benefits.map((b, i) => (
            <BenefitCard key={i} benefit={b} />
          ))}
        </div>
      </div>

      {/* ── CTA Section ── */}
      <div className="bg-gradient-to-r from-primary to-royal-blue-800 py-12">
        <div className="container mx-auto px-6 md:px-12 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-black uppercase mb-4">Ready to Get Started?</h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            Browse our collection of 1000+ designs or order the full pack today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/explore"
              className="bg-white text-primary px-8 py-4 rounded-lg font-bold hover:bg-white/90 transition-all"
            >
              Browse Designs
            </Link>
            <Link
              href="/order"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-bold hover:bg-white/10 transition-all"
            >
              Order Full Pack
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
