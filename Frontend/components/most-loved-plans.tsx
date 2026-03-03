"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";
import { useCategoryStore } from "@/store/category-store";
import { getImageUrl } from "@/lib/api/config";
import { ArrowUpRight } from "lucide-react";

function SplitText({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          variants={{
            hidden: { y: "110%", opacity: 0, rotateX: -60, filter: "blur(4px)" },
            visible: {
              y: 0, opacity: 1, rotateX: 0, filter: "blur(0px)",
              transition: { duration: 0.5, delay: delay + i * 0.03, ease: [0.16, 1, 0.3, 1] },
            },
          }}
          style={{ display: "inline-block", perspective: "400px", transformStyle: "preserve-3d" }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </>
  );
}

export function MostLovedPlans() {
  const { categories, fetchCategories, loading } = useCategoryStore();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const cats = categories.filter((c) => c.isVisibleHome).slice(0, 6);
  if (!loading && cats.length === 0) return null;

  return (
    <section className="bg-[#0c0c0c] py-16 md:py-20" style={{ overflowX: "clip" }}>
      <div className="container mx-auto px-4 md:px-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 md:mb-20"
        >
          <p className="text-[11px] font-black tracking-[0.4em] uppercase text-amber-400 mb-4">
            Most Loved
          </p>
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-[1.0]">
            Floor Plans &{" "}
            <span className="text-white/20">Design Styles</span>
          </h2>
        </motion.div>

        {/* MOBILE VIEW (Compact Grid) */}
        <div className="grid grid-cols-2 gap-4 md:hidden">
          {cats.map((cat, i) => (
            <Link key={cat.id} href={`/category/${cat.slug}`}>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative aspect-[4/5] rounded-xl overflow-hidden bg-slate-800"
              >
                <img
                  src={getImageUrl(cat.imagePath)}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-[10px] font-black text-white uppercase truncate">{cat.name}</h3>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* DESKTOP VIEW (Original Alternating Design) */}
        <div className="hidden md:flex flex-col gap-16 md:gap-20">
          {cats.map((cat, i) => {
            const isEven = i % 2 === 0;

            return (
              <Link key={cat.id} href={`/category/${cat.slug}`}>
                <div className={`flex flex-col ${isEven ? "md:flex-row" : "md:flex-row-reverse"} gap-6 md:gap-10 group cursor-pointer items-center`}>

                  {/* IMAGE — slides from left or right */}
                  <motion.div
                    initial={{ x: isEven ? -300 : 300, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full md:w-[55%] rounded-2xl overflow-hidden relative bg-slate-800 shrink-0"
                    style={{ aspectRatio: "16/9" }}
                  >
                    {/* Amber paint-wipe reveal */}
                    <motion.div
                      initial={{ scaleX: 1 }}
                      whileInView={{ scaleX: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.75, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
                      className="absolute inset-0 z-20 bg-amber-400"
                      style={{ transformOrigin: isEven ? "left" : "right" }}
                    />

                    {cat.imagePath && (
                      <img
                        src={getImageUrl(cat.imagePath)}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                    {/* Index badge */}
                    <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1">
                      <span className="text-[11px] font-black text-white/60 tracking-widest">
                        {(i + 1).toString().padStart(2, "0")}
                      </span>
                    </div>
                  </motion.div>

                  {/* TEXT — slides from opposite side */}
                  <motion.div
                    initial={{ x: isEven ? 300 : -300, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full md:w-[45%] flex flex-col justify-center py-4 md:py-0"
                  >
                    {/* Animated name */}
                    <div className="overflow-hidden mb-5" style={{ perspective: "600px" }}>
                      <motion.h3
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        className="text-3xl md:text-4xl xl:text-5xl font-black text-white uppercase tracking-tight leading-[1.0] group-hover:text-amber-400 transition-colors duration-300"
                      >
                        <SplitText text={cat.name} delay={0.2} />
                      </motion.h3>
                    </div>

                    {/* Underline animate */}
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, delay: 0.5, ease: [0.32, 0.72, 0, 1] }}
                      className="h-[2px] w-14 bg-amber-400 mb-5"
                      style={{ transformOrigin: "left" }}
                    />

                    {/* Description */}
                    <motion.p
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.5, delay: 0.55 }}
                      className="text-white/40 text-sm leading-relaxed mb-8 max-w-sm"
                    >
                      {cat.description ||
                        `Explore our curated ${cat.name.toLowerCase()} designs — built for modern lifestyles with precision and elegance.`}
                    </motion.p>

                    {/* CTA */}
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.4, delay: 0.65 }}
                      className="inline-flex items-center gap-3 px-5 py-2.5 border border-white/15 group-hover:border-amber-400 group-hover:bg-amber-400 text-white/50 group-hover:text-black font-black text-[11px] uppercase tracking-widest rounded-xl transition-all duration-300 w-fit"
                    >
                      Explore
                      <ArrowUpRight size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </motion.div>
                  </motion.div>

                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}
