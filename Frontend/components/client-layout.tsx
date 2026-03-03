"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoadingScreen } from "./loading-screen";
import { StoreInitializer } from "./store-initializer";
import toast, { Toaster } from "react-hot-toast";
import { Check, AlertCircle } from "lucide-react";

export function ClientLayout({ children }: { children: React.ReactNode }) {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2200); // Optimized for premium architectural intro vibe

        return () => clearTimeout(timer);
    }, []);

    return (
        <AnimatePresence mode="wait">
            {isLoading ? (
                <motion.div
                    key="loading"
                    initial={{ opacity: 1 }}
                    exit={{
                        opacity: 0,
                        scale: 1.1,
                        filter: "blur(20px)"
                    }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                    className="fixed inset-0 z-[9999] bg-[#020617]"
                >
                    <LoadingScreen />
                </motion.div>
            ) : (
                <div className="perspective-container">
                    <motion.div
                        key="content"
                        initial={{
                            opacity: 0,
                            y: 40,
                            rotateX: 12,
                            scale: 0.96,
                            z: -100
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            rotateX: 0,
                            scale: 1,
                            z: 0
                        }}
                        transition={{
                            duration: 1.2,
                            ease: [0.22, 1, 0.36, 1],
                            delay: 0.1
                        }}
                        style={{ transformStyle: "preserve-3d" }}
                    >
                        <Toaster
                            position="top-center"
                            reverseOrder={false}
                            gutter={8}
                            containerStyle={{
                                top: 20,
                            }}
                            toastOptions={{
                                duration: 4000,
                                style: {
                                    background: '#ffffff',
                                    color: '#334155', // slate-700
                                    borderRadius: '16px',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    padding: '12px 20px',
                                    border: '1px solid rgba(0,0,0,0.06)',
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                                    maxWidth: '90vw',
                                },
                                success: {
                                    duration: 3000,
                                    icon: (
                                        <div className="flex items-center justify-center shrink-0 w-6 h-6 bg-green-500 rounded-full shadow-sm mr-3">
                                            <Check className="text-white" size={12} strokeWidth={4} />
                                        </div>
                                    ),
                                },
                                error: {
                                    duration: 5000,
                                    icon: (
                                        <div className="flex items-center justify-center shrink-0 w-6 h-6 bg-red-500 rounded-full shadow-sm mr-3">
                                            <AlertCircle className="text-white" size={12} strokeWidth={4} />
                                        </div>
                                    ),
                                },
                            }}
                        />
                        <StoreInitializer />
                        {children}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
