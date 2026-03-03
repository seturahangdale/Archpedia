"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Package, CheckCircle, Download, FileText, Box, Zap,
  Loader2, ArrowRight, Star, Shield, Truck, Award,
  ChevronRight, Sparkles, Crown, Check
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePricingStore, PricingPlan } from "@/store/pricing-store";
import { useSettingsStore } from "@/store/settings-store";
import { CheckoutForm } from "@/components/checkout-form";
import { ThankYouModal } from "@/components/thank-you-modal";

const fileTypes = [
  { icon: FileText, name: "AutoCAD Files", description: "Fully editable .dwg files for complete customization", extension: ".dwg", color: "from-amber-500 to-orange-600" },
  { icon: Box, name: "CAD Files", description: "Complete CAD package with all layers and details", extension: ".cad", color: "from-blue-500 to-indigo-600" },
  { icon: Package, name: "3D Max Files", description: "3D models for realistic renders and visualization", extension: ".max", color: "from-purple-500 to-violet-600" },
  { icon: Download, name: "PDF Plans", description: "High-resolution printable floor plans", extension: ".pdf", color: "from-emerald-500 to-teal-600" },
];

const trustBadges = [
  { icon: Shield, label: "100% Secure", sub: "Encrypted delivery" },
  { icon: Truck, label: "Free Shipping", sub: "Pan India courier" },
  { icon: Award, label: "Lifetime Access", sub: "No expiry ever" },
  { icon: Star, label: "1000+ Designs", sub: "Professional grade" },
];

const deliverySteps = [
  { step: "01", title: "Place Order", desc: "Select your pack and fill the checkout form securely." },
  { step: "02", title: "24hr Dispatch", desc: "Your pen drive is loaded and dispatched within 24 hours." },
  { step: "03", title: "Doorstep Delivery", desc: "Receive your premium USB drive via express courier." },
];

export default function OrderPage() {
  const { plans: packs, loading, fetchPlans } = usePricingStore();
  const { settings } = useSettingsStore();
  const [selectedPack, setSelectedPack] = useState<PricingPlan | null>(null);
  const [showThankYou, setShowThankYou] = useState(false);

  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-16 lg:pt-28 overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-[400px] md:min-h-[520px] flex items-center overflow-hidden">
        {/* animated gradient orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-amber-500/20 rounded-full blur-[80px] md:blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[250px] md:w-[450px] h-[250px] md:h-[450px] bg-indigo-600/20 rounded-full blur-[80px] md:blur-[120px] animate-pulse" style={{ animationDelay: '1.5s' }} />
        </div>

        {/* grid overlay */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '40px 40px md:60px 60px' }} />

        <div className="relative container mx-auto px-6 md:px-12 py-10 md:py-20">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-4 md:mb-6">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 border border-amber-500/30 rounded-full">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-400">Premium Collection</span>
              </div>
            </div>
            <h1 className="text-4xl md:text-7xl font-black text-white leading-[1.05] tracking-tight mb-4 md:mb-6 uppercase">
              Architectural<br />
              <span className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 bg-clip-text text-transparent">Data Bank</span>
            </h1>
            <p className="text-sm md:text-lg text-white/50 max-w-xl mx-auto md:mx-0 leading-relaxed mb-8 md:mb-10">
              1000+ professional architectural designs — CAD, 3D Max &amp; PDFs —
              delivered on a <span className="text-white/80 font-semibold">premium 32GB USB drive</span>.
            </p>

            {/* Trust Badges - Improved for Mobile */}
            <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 md:gap-3">
              {trustBadges.map((b, i) => {
                const Icon = b.icon;
                return (
                  <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.1 }}
                    className="flex items-center gap-2 p-3 md:px-4 md:py-2.5 bg-white/5 border border-white/10 rounded-xl md:rounded-xl backdrop-blur-sm text-left">
                    <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-400 shrink-0" />
                    <div>
                      <p className="text-[10px] md:text-xs font-black text-white leading-tight">{b.label}</p>
                      <p className="text-[8px] md:text-[9px] text-white/40 uppercase tracking-widest hidden sm:block">{b.sub}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="relative py-12 md:py-24 px-6 md:px-12">
        <div className="container mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10 md:mb-16">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500/70 mb-2">Choose Your Pack</p>
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-3">
              Select Your <span className="bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">Data Pack</span>
            </h2>
            <p className="text-white/40 max-w-xl mx-auto text-xs md:text-sm">
              All designs delivered on a high-speed premium 32GB USB Pen Drive via express parcel.
            </p>
          </motion.div>

          {loading && packs.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-amber-400 animate-spin mb-4" />
              <p className="text-white/40 font-medium">Loading premium packs...</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {packs.map((pack, index) => (
                <motion.div
                  key={pack.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6 }}
                  className={`relative rounded-3xl overflow-hidden border transition-all duration-500 cursor-pointer group ${pack.popular
                    ? "border-amber-500/60 shadow-[0_0_60px_rgba(245,158,11,0.2)]"
                    : "border-white/10 hover:border-white/20"
                    }`}
                  onClick={() => setSelectedPack(pack)}
                >
                  {/* card background */}
                  <div className={`absolute inset-0 ${pack.popular ? "bg-gradient-to-br from-[#1a1508] via-[#12100a] to-[#0a0a0f]" : "bg-gradient-to-br from-[#111118] to-[#0a0a0f]"}`} />

                  {pack.popular && (
                    <>
                      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                      <div className="absolute -top-16 -right-16 w-40 h-40 bg-amber-500/15 rounded-full blur-2xl" />
                    </>
                  )}

                  <div className="relative p-5 md:p-7">
                    {/* popular badge */}
                    {pack.popular && (
                      <div className="flex items-center gap-1.5 mb-3 md:mb-5">
                        <div className="flex items-center gap-1 px-2 py-0.5 md:px-3 md:py-1 bg-amber-500/20 border border-amber-500/40 rounded-full">
                          <Crown className="w-2.5 h-2.5 md:w-3 h-3 text-amber-400" />
                          <span className="text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-amber-400">Best Seller</span>
                        </div>
                      </div>
                    )}

                    <h3 className="text-lg md:text-xl font-black text-white mb-0.5 md:mb-1 tracking-tight uppercase">{pack.name}</h3>
                    <p className="text-[10px] md:text-sm text-white/40 mb-4 md:mb-6 leading-tight md:min-h-[36px]">{pack.description}</p>

                    {/* price */}
                    <div className="mb-4 md:mb-6">
                      <div className="flex items-baseline gap-1">
                        <span className={`text-3xl md:text-5xl font-black tracking-tight ${pack.popular ? "text-amber-400" : "text-white"}`}>
                          ₹{pack.price.toLocaleString()}
                        </span>
                        <span className="text-white/30 text-[10px] md:text-sm font-medium ml-1">one-time</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2 md:mt-3 px-2 md:px-3 py-1 md:py-2 bg-white/5 rounded-lg md:rounded-xl border border-white/5 w-fit">
                        <Package className="w-3 h-3 md:w-4 md:h-4 text-amber-400/70" />
                        <span className="text-[9px] md:text-xs font-bold text-white/60">{pack.designs.toLocaleString()} Designs</span>
                      </div>
                    </div>

                    {/* features */}
                    <ul className="space-y-1.5 md:space-y-3 mb-6 md:mb-8">
                      {pack.features.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 md:gap-3">
                          <div className={`mt-1 w-3.5 h-3.5 md:w-4 md:h-4 rounded-full flex items-center justify-center shrink-0 ${pack.popular ? "bg-amber-500/10 border border-amber-500/20" : "bg-white/5 border border-white/5"}`}>
                            <Check className={`w-2 md:w-2.5 h-2 md:h-2.5 ${pack.popular ? "text-amber-400" : "text-white/40"}`} />
                          </div>
                          <span className="text-[11px] md:text-sm text-white/40 leading-none">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedPack(pack); }}
                      className={`w-full py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-sm uppercase tracking-widest flex items-center justify-center gap-2 md:gap-3 transition-all duration-300 ${pack.popular
                        ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-midnight-950 shadow-lg shadow-amber-500/20"
                        : "bg-white/5 border border-white/10 text-white"
                        }`}
                    >
                      {pack.ctaLabel}
                      <ArrowRight className="w-3 h-3 md:w-4 md:h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── WHAT'S INCLUDED ── */}
      <section className="py-12 md:py-20 px-6 md:px-12">
        <div className="container mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10 md:mb-14">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500/70 mb-2">Pack Contents</p>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-2 uppercase">What&apos;s Inside?</h2>
            <p className="text-white/40 text-xs md:text-sm">Professional file formats ready for use</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            {fileTypes.map((ft, i) => {
              const Icon = ft.icon;
              return (
                <motion.div
                  key={ft.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="relative bg-white/[0.04] border border-white/10 rounded-2xl p-4 md:p-6 overflow-hidden group hover:border-white/20 transition-all duration-300"
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `radial-gradient(circle at 50% 0%, rgba(255,255,255,0.04), transparent 70%)` }} />
                  <div className={`inline-flex items-center justify-center w-10 h-10 md:w-12 h-12 rounded-xl bg-gradient-to-br ${ft.color} mb-3 md:mb-4 shadow-lg shrink-0`}>
                    <Icon className="w-5 h-5 md:w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-black text-xs md:text-base text-white mb-1 uppercase">{ft.name}</h3>
                  <p className="text-[10px] md:text-sm text-white/40 mb-3 leading-relaxed hidden md:block">{ft.description}</p>
                  <span className={`inline-block px-2 py-0.5 md:px-3 md:py-1 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest bg-gradient-to-r ${ft.color} text-white`}>
                    {ft.extension}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── DELIVERY PROCESS ── */}
      <section className="py-12 md:py-20 px-6 md:px-12">
        <div className="container mx-auto">
          <div className="relative rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-white/10">
            {/* background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#13111f] via-[#0e0c1a] to-[#0a0a0f]" />
            <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/5 md:bg-purple-600/10 rounded-full blur-3xl shadow-amber-500/5 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/5 md:bg-amber-500/10 rounded-full blur-3xl shadow-purple-600/5 pointer-events-none" />

            <div className="relative p-7 md:p-16">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10 md:mb-14">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500/70 mb-2">How It Works</p>
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase">Delivery Process</h2>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-6 md:gap-8 relative">
                {/* connecting line */}
                <div className="hidden md:block absolute top-8 left-[16.66%] right-[16.66%] h-px bg-gradient-to-r from-amber-500/30 via-amber-500/10 to-amber-500/30" />

                {deliverySteps.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="flex md:flex-col items-center gap-4 md:text-center"
                  >
                    <div className="relative inline-flex shrink-0">
                      <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.15)]">
                        <span className="text-xl md:text-2xl font-black text-amber-400">{s.step}</span>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-base md:text-lg font-black text-white mb-1 md:mb-2 text-left md:text-center uppercase">{s.title}</h4>
                      <p className="text-[11px] md:text-sm text-white/40 leading-relaxed text-left md:text-center">{s.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT CTA ── */}
      <section className="py-12 md:py-20 px-6 md:px-12">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-white/10 p-7 md:p-14"
          >
            {/* background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#111118] to-[#0a0a0f]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
            <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl opacity-20 pointer-events-none" />

            <div className="relative grid md:grid-cols-2 gap-8 md:gap-10 items-center">
              {/* Left — heading */}
              <div className="text-center md:text-left">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500/70 mb-2">Get In Touch</p>
                <h3 className="text-2xl md:text-4xl font-black text-white leading-tight mb-4 uppercase">
                  Have Questions?<br />
                  <span className="bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">We&apos;re Here.</span>
                </h3>

                {/* WhatsApp button */}
                <a
                  href={`https://wa.me/${(settings?.contactPhone || '919876543210').replace(/\D/g, '')}?text=${encodeURIComponent("Hello! I have a question about Indian Archpedia designs...")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 w-full md:w-auto px-7 py-4 bg-[#25D366] text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#1ebe5d] transition-all duration-300 shadow-[0_8px_30px_rgba(37,211,102,0.3)] hover:scale-[1.02]"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Chat with Us
                </a>
              </div>

              {/* Right — contact cards */}
              <div className="space-y-4">
                {/* Phone */}
                <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/8 rounded-2xl hover:border-amber-500/30 transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-0.5">Phone</p>
                    <a href={`tel:${settings?.contactPhone || '+91 98765 43210'}`} className="text-white font-bold text-sm hover:text-amber-400 transition-colors">{settings?.contactPhone || '+91 98765 43210'}</a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/8 rounded-2xl hover:border-amber-500/30 transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-0.5">Email</p>
                    <a href={`mailto:${settings?.contactEmail || 'info@arkpedia.com'}`} className="text-white font-bold text-sm hover:text-amber-400 transition-colors">{settings?.contactEmail || 'info@arkpedia.com'}</a>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/8 rounded-2xl hover:border-amber-500/30 transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-0.5">Location</p>
                    <p className="text-white font-bold text-sm">{settings?.address || 'Architecture Hub, BKC, Mumbai, Maharashtra 400051'}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Checkout Modal */}
      <AnimatePresence>
        {selectedPack && (
          <CheckoutForm
            plan={selectedPack}
            onClose={() => setSelectedPack(null)}
            onSuccess={() => { setSelectedPack(null); setShowThankYou(true); }}
          />
        )}
      </AnimatePresence>

      <ThankYouModal isOpen={showThankYou} onClose={() => setShowThankYou(false)} />
    </div>
  );
}
