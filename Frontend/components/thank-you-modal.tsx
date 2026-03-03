"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";

interface ThankYouModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ThankYouModal({ isOpen, onClose }: ThankYouModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Container */}
            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.3)] overflow-hidden text-center p-6"
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors"
                >
                    <X size={18} />
                </button>

                {/* Content */}
                <div className="flex flex-col items-center">
                    <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", duration: 0.5, delay: 0.1 }}
                        className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4 border border-green-100"
                    >
                        <CheckCircle2 size={32} strokeWidth={3} />
                    </motion.div>

                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight mb-2">Thank You!</h2>
                    <p className="text-sm text-slate-500 font-medium mb-6 max-w-[90%] mx-auto">
                        Your request has been received. Our team will get back to you shortly to discuss your dream project.
                    </p>

                    <button
                        onClick={onClose}
                        className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/30 hover:bg-blue-700 active:scale-[0.98] transition-all"
                    >
                        Close
                    </button>

                    <p className="mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        Detailed quote will be sent to your email.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
