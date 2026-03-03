"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

const rooms = [
  {
    id: "bedroom",
    name: "Bedroom",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=400&h=400&fit=crop",
    slug: "bedroom",
  },
  {
    id: "kitchen",
    name: "Kitchen",
    image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=400&h=400&fit=crop",
    slug: "kitchen",
  },
  {
    id: "living",
    name: "Living Area",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=400&h=400&fit=crop",
    slug: "living-area",
  },
  {
    id: "dining",
    name: "Dining Area",
    image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400&h=400&fit=crop",
    slug: "dining-area",
  },
  {
    id: "kids",
    name: "Kids Room",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop",
    slug: "kids-room",
  },
  {
    id: "toilet",
    name: "Toilet",
    image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&h=400&fit=crop",
    slug: "toilet",
  },
  {
    id: "entrance",
    name: "Entrance",
    image: "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=400&h=400&fit=crop",
    slug: "entrance",
  },
  {
    id: "pooja",
    name: "Pooja Room",
    image: "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=400&h=400&fit=crop",
    slug: "pooja",
  },
];

export function InteriorByRooms() {
  return (
    <section className="py-10 bg-drafting-paper relative overflow-hidden border-y border-midnight-100/10">
      {/* Structural Accents */}
      <div className="absolute top-0 right-1/4 w-[1px] h-full bg-gold-500/5 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-[1px] h-full bg-gold-500/5 pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="text-center mb-24"
        >
          <div className="technical-label mb-4">Space Optimization / Studio v3</div>
          <h2 className="text-4xl sm:text-5xl md:text-8xl font-black mb-6 text-midnight-950 font-outfit tracking-tighter uppercase leading-none">
            Interior <span className="text-gold-500">Studios</span>
          </h2>
          <div className="flex items-center justify-center gap-4">
            <div className="w-12 h-[1px] bg-gold-500/30" />
            <p className="text-lg text-midnight-500 font-mono tracking-widest uppercase opacity-60">
              Visualizing Living Ecosystems
            </p>
            <div className="w-12 h-[1px] bg-gold-500/30" />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 perspective-container">
          {rooms.map((room, index) => {
            const roomID = `ROOM-${(index + 1).toString().padStart(2, '0')}`;

            return (
              <Link key={room.id} href={`/interior/${room.slug}`}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{
                    rotateY: 10,
                    rotateX: -5,
                    z: 20
                  }}
                  className="relative prism-border group cursor-pointer aspect-[4/5] bg-white transition-all duration-700 shadow-xl hover:shadow-gold-500/20"
                >
                  {/* Internal Content Container needed because prism-border is a wrapper */}
                  <div className="absolute inset-0 bg-white rounded-2xl overflow-hidden">
                    {/* Image Layer with Technical Grayscale Reveal */}
                    <div className="relative w-full h-[70%] overflow-hidden bg-slate-100">
                      <Image
                        src={room.image}
                        alt={room.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover transition-all duration-1000 group-hover:scale-110 grayscale group-hover:grayscale-0"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-midnight-900/10 group-hover:bg-transparent transition-colors duration-500" />

                      {/* Scanner Line Overlay */}
                      <div className="scanner-line opacity-0 group-hover:animate-scanner" />

                      {/* Room ID Badge */}
                      <div className="absolute top-4 left-4 z-20">
                        <span className="bg-midnight-950/80 text-white text-[8px] font-mono font-bold px-2 py-1 tracking-widest backdrop-blur-md border border-white/10">
                          {roomID}
                        </span>
                      </div>
                    </div>

                    {/* Info Area */}
                    <div className="h-[30%] p-6 flex flex-col justify-center bg-white relative z-10 transition-colors duration-500 group-hover:bg-midnight-50/50">
                      <div className="text-[10px] text-gold-600 font-mono font-bold tracking-widest mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        TRENDING / +12%
                      </div>
                      <h3 className="text-2xl font-black text-midnight-950 font-outfit uppercase tracking-tighter group-hover:text-gold-600 transition-colors">
                        {room.name}
                      </h3>

                      {/* Hidden Detail Reveal */}
                      <div className="mt-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                        <span className="text-[9px] font-bold text-midnight-400 font-mono tracking-widest uppercase">
                          Explore Render
                        </span>
                        <span className="text-gold-500 text-lg">→</span>
                      </div>
                    </div>
                  </div>

                  {/* Decorative 3D Glow */}
                  <div className="absolute -inset-4 bg-gold-500/5 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-1000 -z-10" />
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
