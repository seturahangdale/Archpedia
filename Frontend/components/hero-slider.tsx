'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronRight, Loader2 } from "lucide-react";
import { getActiveSlides, HeroSlide } from "@/lib/api/hero-slides";
import { HERO_IMAGES } from "@/lib/constants";
import Link from "next/link";
import { getImageUrl } from "@/lib/api/config";

export function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sweepKey, setSweepKey] = useState(0);

  useEffect(() => {
    async function loadSlides() {
      try {
        const data = await getActiveSlides();
        setSlides(data);
      } catch (error) {
        console.error("Failed to load hero slides:", error);
      } finally {
        setLoading(false);
      }
    }
    loadSlides();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setSweepKey((k) => k + 1);
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  if (loading) {
    return (
      <section className="h-[600px] md:h-[700px] lg:h-[800px] bg-[#020617] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-gold-500 animate-spin opacity-50" />
      </section>
    );
  }

  const displaySlides =
    slides.length > 0
      ? slides
      : HERO_IMAGES.map((img, i) => ({
        id: `fallback-${i}`,
        title: "Elevate Your Architectural Vision",
        subtitle: "India's most exclusive library of real building projects.",
        imagePath: img,
        buttonText: "Browse Designs",
        buttonLink: "/explore",
        displayOrder: i,
        isActive: true,
      }));

  const currentSlide = displaySlides[currentIndex];

  return (
    <section className="relative h-[450px] md:h-[600px] lg:h-[750px] overflow-hidden bg-[#020617]">
      {/* Base background */}
      <div className="absolute inset-0 z-0 bg-[#020617]" />

      {/* ── SLIDE IMAGES with Diagonal Wipe + Zoom Punch ── */}
      <AnimatePresence initial={false}>
        <motion.div
          key={currentSlide.id}
          initial={{
            clipPath: "polygon(110% 0%, 110% 0%, 100% 100%, 100% 100%)",
            opacity: 1,
          }}
          animate={{
            clipPath: "polygon(0% 0%, 110% 0%, 100% 100%, -10% 100%)",
            opacity: 1,
          }}
          exit={{
            scale: 1.18,
            opacity: 0,
            filter: "blur(18px) brightness(0.6)",
          }}
          transition={{
            clipPath: { duration: 1.1, ease: [0.83, 0, 0.17, 1] },
            scale: { duration: 1.0, ease: [0.55, 0, 1, 0.45] },
            opacity: { duration: 0.7, ease: "easeIn" },
            filter: { duration: 0.7 },
          }}
          className="absolute inset-0 z-10"
        >
          {/* Ken Burns with pan */}
          <motion.div
            initial={{ scale: 1.0, x: 0, y: 0 }}
            animate={{ scale: 1.0, x: 0, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative w-full h-full"
          >
            <Image
              src={getImageUrl(currentSlide.imagePath)}
              alt={currentSlide.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* ── SWEEP LINE — gold diagonal streak ── */}
      <AnimatePresence>
        <motion.div
          key={`sweep-${sweepKey}`}
          initial={{ left: "105%", opacity: 1, skewX: "-8deg" }}
          animate={{ left: "-10%", opacity: [1, 1, 0] }}
          exit={{}}
          transition={{ duration: 1.1, ease: [0.83, 0, 0.17, 1] }}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: "6px",
            background:
              "linear-gradient(to bottom, transparent 0%, rgba(212,175,55,0.9) 30%, white 50%, rgba(212,175,55,0.9) 70%, transparent 100%)",
            zIndex: 35,
            pointerEvents: "none",
            boxShadow: "0 0 30px 8px rgba(212,175,55,0.4)",
            transform: "skewX(-8deg)",
          }}
        />
      </AnimatePresence>

      {/* ── Overlays ── */}
      <div className="absolute inset-0 z-20 bg-black/35" />
      <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      {/* Vignette sides - subtle left only */}
      <div className="absolute inset-0 z-20 bg-gradient-to-r from-black/20 via-transparent to-transparent" />

      {/* ── TEXT CONTENT with staggered blur reveal ── */}
      <div className="relative z-30 container mx-auto px-6 sm:px-8 h-full flex items-center">
        <div className="max-w-4xl text-white">
          <AnimatePresence mode="wait">
            <motion.div
              key={`content-${currentSlide.id}`}
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.12, delayChildren: 0.5 } },
                exit: { transition: { staggerChildren: 0.06 } },
              }}
            >
              {/* Badge */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
                  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7 } },
                  exit: { opacity: 0, y: -10, filter: "blur(6px)", transition: { duration: 0.3 } },
                }}
                className="inline-flex items-center gap-3 mb-6 px-4 py-2 bg-gold-500/10 border border-gold-500/20 text-gold-400 rounded-full text-xs font-bold tracking-wider uppercase"
              >
                <span className="flex h-2 w-2 rounded-full bg-gold-500 animate-pulse" />
                Premium Architectural Library
              </motion.div>

              {/* Title */}
              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 30, filter: "blur(12px)", skewX: 2 },
                  visible: { opacity: 1, y: 0, filter: "blur(0px)", skewX: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
                  exit: { opacity: 0, y: -15, filter: "blur(8px)", transition: { duration: 0.4 } },
                }}
                className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
              >
                {currentSlide.title}
              </motion.h1>

              {/* Subtitle */}
              {currentSlide.subtitle && (
                <motion.p
                  variants={{
                    hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
                    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7 } },
                    exit: { opacity: 0, y: -10, filter: "blur(6px)", transition: { duration: 0.3 } },
                  }}
                  className="text-xl md:text-2xl mb-10 text-slate-200 max-w-2xl leading-relaxed font-medium"
                >
                  {currentSlide.subtitle}
                </motion.p>
              )}

              {/* Buttons */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
                  exit: { opacity: 0, y: -10, transition: { duration: 0.3 } },
                }}
                className="flex flex-row items-center gap-4 sm:gap-6"
              >
                <Link
                  href={currentSlide.buttonLink || "/explore"}
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-gold-500 hover:bg-gold-600 text-black font-bold rounded-xl transition-all flex items-center gap-2 group shadow-xl shadow-gold-500/20 whitespace-nowrap text-sm sm:text-base"
                >
                  {currentSlide.buttonText || "Browse Designs"}
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/order"
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold rounded-xl transition-all whitespace-nowrap text-sm sm:text-base"
                >
                  Order Full Pack
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── DOT indicators ── */}
      {displaySlides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex gap-3">
          {displaySlides.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setSweepKey((k) => k + 1);
                setCurrentIndex(index);
              }}
              className={`h-1 transition-all duration-500 rounded-full ${index === currentIndex
                ? "w-12 bg-gold-500 shadow-lg shadow-gold-500/50"
                : "w-6 bg-white/30 hover:bg-white/50"
                }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
