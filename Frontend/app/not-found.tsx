'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 overflow-hidden relative">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-gold-500/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/20 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-2xl w-full text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h1 className="text-[150px] md:text-[200px] font-black leading-none text-white/5 select-none font-outfit">
            404
          </h1>

          <div className="mt-[-60px] md:mt-[-80px]">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Page <span className="text-gold-500">Not Found</span>
            </h2>
            <p className="text-slate-400 text-lg md:text-xl mb-12 max-w-lg mx-auto leading-relaxed">
              Bhai, ye page shayad kisi purane nakishe ki tarah kho gaya hai. Wapas chalo aur sahi rasta dhundo!
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link
                href="/"
                className="w-full sm:w-auto px-8 py-4 bg-gold-500 hover:bg-gold-600 text-black font-bold rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-gold-500/20 group"
              >
                <Home size={20} />
                Back to Home
              </Link>
              <Link
                href="/explore"
                className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl border border-white/10 transition-all flex items-center justify-center gap-3 backdrop-blur-md"
              >
                <Search size={20} />
                Explore Designs
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Home Link with Arrow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-16"
        >
          <button
            onClick={() => window.history.back()}
            className="text-slate-500 hover:text-white transition-colors flex items-center gap-2 mx-auto font-semibold uppercase tracking-widest text-xs"
          >
            <ArrowLeft size={16} />
            Go Back to previous page
          </button>
        </motion.div>
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 z-[1] pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />
    </div>
  );
}
