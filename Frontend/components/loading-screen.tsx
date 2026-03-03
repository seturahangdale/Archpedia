"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function LoadingScreen() {
    const [progress, setProgress] = useState(0);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const updateInterval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(updateInterval);
                    return 100;
                }
                // Custom easing logic for professional count
                const remaining = 100 - prev;
                const increment = Math.max(0.1, remaining * 0.08);
                const next = prev + increment;
                return Math.min(next, 100);
            });
        }, 40);
        return () => clearInterval(updateInterval);
    }, []);

    if (!mounted) return null;

    return (
        <div className="fixed inset-0 z-[9999] bg-[#000000] flex flex-col items-center justify-center overflow-hidden font-outfit">

            {/* SUBTLE AMBIENT GLOW */}
            <motion.div
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[40vh] opacity-20"
                style={{
                    background: 'radial-gradient(circle at center, #C5A059 0%, transparent 70%)'
                }}
                animate={{
                    opacity: [0.1, 0.3, 0.1],
                    scale: [1, 1.2, 1]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* MINIMALIST BRANDING CORE */}
            <div className="relative z-10 flex flex-col items-center">

                {/* PROPER POP-UP REVEAL */}
                <div className="flex flex-col items-center gap-2">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0, y: 40 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        transition={{
                            type: "spring",
                            damping: 12,
                            stiffness: 100,
                            duration: 0.8
                        }}
                    >
                        <h1 className="text-5xl sm:text-7xl font-black text-white tracking-[-0.05em] uppercase text-center">
                            Indian
                        </h1>
                    </motion.div>

                    <motion.div
                        initial={{ scale: 0.8, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        transition={{
                            type: "spring",
                            damping: 12,
                            stiffness: 100,
                            delay: 0.2,
                            duration: 0.8
                        }}
                    >
                        <h1 className="text-5xl sm:text-7xl font-black text-gold-500 tracking-[-0.05em] uppercase text-center">
                            Archpedia
                        </h1>
                    </motion.div>
                </div>

                {/* PIXEL-PERFECT PROGRESS LINE */}
                <div className="mt-16 w-48 sm:w-64">
                    <div className="h-[1px] w-full bg-white/10 relative overflow-hidden">
                        <motion.div
                            className="absolute top-0 left-0 h-full bg-gold-500 shadow-[0_0_10px_#C5A059]"
                            style={{ width: `${progress}%` }}
                            transition={{ ease: "linear" }}
                        />
                    </div>

                    <div className="flex justify-between items-center mt-3 mx-1">
                        <span className="text-[9px] text-white/30 font-bold uppercase tracking-[0.4em]">
                            Loading Library
                        </span>
                        <span className="text-[10px] font-mono text-gold-500/80 font-black">
                            {Math.floor(progress)}%
                        </span>
                    </div>
                </div>
            </div>

            {/* MINIMALIST FOOTER */}
            <div className="absolute bottom-12">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="flex flex-col items-center gap-2"
                >
                    <span className="text-[8px] text-white/20 font-medium tracking-[0.8em] uppercase">
                        Architectural Excellence
                    </span>
                    <div className="h-4 w-[1px] bg-gold-500/20" />
                </motion.div>
            </div>
        </div>
    );
}
