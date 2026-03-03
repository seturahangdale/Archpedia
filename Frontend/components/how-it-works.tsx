"use client";

import { motion } from "framer-motion";
import { Search, Eye, Phone, Package, FileCheck } from "lucide-react";
import Link from "next/link";

const steps = [
  { id: 1, icon: Search, title: "Browse Designs", description: "Explore 1000+ architectural designs across residential, commercial & more.", color: "#f59e0b" },
  { id: 2, icon: Eye, title: "Preview Demo", description: "View 100 free demo projects with detailed floor plans and elevations.", color: "#fb923c" },
  { id: 3, icon: Phone, title: "Contact & Order", description: "Reach us via WhatsApp, call, or form. Our expert will guide your order.", color: "#a78bfa" },
  { id: 4, icon: Package, title: "Receive Pen Drive", description: "All 1000 projects on a 32GB pen drive delivered to your doorstep in 3–5 days.", color: "#34d399" },
  { id: 5, icon: FileCheck, title: "Edit & Use Files", description: "Access full AutoCAD, 3D views, and PDFs with lifetime use rights.", color: "#60a5fa" },
];

const stagger = ["-translate-y-8", "translate-y-4", "-translate-y-12", "translate-y-8", "-translate-y-4"];

export function HowItWorks() {
  return (
    <section className="bg-[#080808] py-20 md:py-28" style={{ overflowX: "clip" }}>
      <div className="container mx-auto px-4 md:px-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-24 relative"
        >
          {/* Background glow blob */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-72 h-20 bg-amber-400/10 blur-[80px] rounded-full" />
          </div>

          <p className="relative text-[10px] font-black tracking-[0.45em] uppercase text-amber-400 mb-5">
            Simple Process
          </p>
          <h2 className="relative text-5xl md:text-7xl font-black tracking-tight leading-[1.0] mb-5">
            <span className="text-white">How It </span>
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #f97316 100%)" }}
            >
              Works
            </span>
          </h2>
          <p className="relative text-slate-500 text-sm max-w-md mx-auto leading-relaxed">
            Get 1000+ professional architectural designs in just 5 simple steps.
          </p>

          {/* Decorative line */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative mt-8 h-px max-w-xs mx-auto origin-left"
            style={{ background: "linear-gradient(90deg, transparent, #f59e0b, transparent)" }}
          />
        </motion.div>

        {/* ── Staggered cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 items-center pb-10">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.7, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -10, transition: { duration: 0.35, ease: "easeOut" } }}
                className={`group relative ${stagger[index]} hidden lg:block`}
              >
                <StepCard step={step} Icon={Icon} index={index} />
              </motion.div>
            );
          })}

          {/* Mobile: no stagger */}
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={`m-${step.id}`}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="block lg:hidden"
              >
                <StepCard step={step} Icon={Icon} index={index} />
              </motion.div>
            );
          })}
        </div>

        {/* ── Connecting dot line (desktop only) ── */}
        <div className="hidden lg:flex items-center justify-center gap-0 -mt-2 mb-16 px-[calc(10%+40px)]">
          {steps.map((_, i) => (
            <div key={i} className="flex items-center flex-1">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
              />
              {i < steps.length - 1 && (
                <motion.div
                  initial={{ scaleX: 0, originX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.15 + 0.1 }}
                  className="flex-1 h-px"
                  style={{ background: "linear-gradient(90deg, #f59e0b, rgba(245,158,11,0.2))" }}
                />
              )}
            </div>
          ))}
        </div>

        {/* ── CTA Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="relative rounded-3xl overflow-hidden p-8 md:p-10 flex flex-col sm:flex-row items-center justify-between gap-6"
          style={{ background: "linear-gradient(135deg, #111 0%, #1a1400 50%, #111 100%)", border: "1px solid rgba(245,158,11,0.15)" }}
        >
          {/* Glow blob inside CTA */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-64 h-16 bg-amber-400/8 blur-[60px] pointer-events-none" />

          <div className="relative">
            <p className="text-white font-black text-xl md:text-2xl tracking-tight mb-1">
              Ready to get started?
            </p>
            <p className="text-white/30 text-sm">
              Browse 1000+ designs and place your order today.
            </p>
          </div>
          <div className="relative flex gap-3 shrink-0">
            <Link
              href="/explore"
              className="px-7 py-3.5 font-black text-xs uppercase tracking-widest rounded-2xl transition-all duration-200 text-black"
              style={{ background: "linear-gradient(135deg, #f59e0b, #f97316)", boxShadow: "0 0 30px rgba(245,158,11,0.25)" }}
            >
              Browse Designs
            </Link>
            <Link
              href="/order"
              className="px-7 py-3.5 border border-white/10 hover:border-amber-400/40 text-white/40 hover:text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all duration-200"
            >
              Order Now
            </Link>
          </div>
        </motion.div>

      </div>
    </section>
  );
}

// ── Card sub-component ──
function StepCard({ step, Icon, index }: { step: (typeof steps)[0]; Icon: any; index: number }) {
  return (
    <div
      className="relative rounded-2xl p-6 overflow-hidden cursor-pointer group h-full"
      style={{
        background: "linear-gradient(160deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
        border: "1px solid rgba(255,255,255,0.06)",
        transition: "border-color 0.4s, box-shadow 0.4s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = `${step.color}40`;
        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 40px ${step.color}10, inset 0 0 30px ${step.color}05`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.06)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
      }}
    >
      {/* Colored glow blob behind icon */}
      <div
        className="absolute top-2 left-2 w-20 h-20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: step.color }}
      />

      {/* Giant outline number watermark */}
      <span
        className="absolute -bottom-3 -right-1 text-[88px] font-black leading-none select-none pointer-events-none"
        style={{
          color: "transparent",
          WebkitTextStroke: `1px ${step.color}18`,
          transition: "WebkitTextStroke 0.4s",
        }}
      >
        {step.id}
      </span>

      {/* Top: icon + number tag */}
      <div className="relative z-10 flex items-start justify-between mb-7">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-400"
          style={{ background: "rgba(255,255,255,0.05)" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.background = step.color;
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.05)";
          }}
        >
          <Icon size={18} className="text-slate-400" />
        </div>
        <span className="text-[9px] font-black tracking-[0.25em] mt-1.5" style={{ color: `${step.color}50` }}>
          {step.id.toString().padStart(2, "0")}
        </span>
      </div>

      {/* Text */}
      <div className="relative z-10">
        <h3
          className="text-sm font-black text-white uppercase tracking-tight leading-tight mb-2.5 transition-colors duration-300 group-hover:text-amber-400"
        >
          {step.title}
        </h3>
        <div className="w-8 h-px mb-3 transition-all duration-500 group-hover:w-full" style={{ background: step.color + "60" }} />
        <p className="text-[11px] text-white/30 leading-relaxed">
          {step.description}
        </p>
      </div>
    </div>
  );
}
