"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, AlertCircle } from "lucide-react";
import { usePopupTrigger } from "@/hooks/use-popup-trigger";
import { ThankYouModal } from "./thank-you-modal";
import { API_BASE_URL } from "@/lib/api/config";
import toast from "react-hot-toast";

export function LeadPopup() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showThankYou, setShowThankYou] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { showPopup: rawShowPopup, setShowPopup: setRawShowPopup } = usePopupTrigger();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    plotSize: "",
    requirement: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE_URL}/Contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          plotSize: formData.plotSize,
          requirement: formData.requirement,
          message: `Inquiry via Lead Popup. Requirement: ${formData.requirement}`
        }),
      });

      if (!res.ok) {
        throw new Error("Submission failed");
      }

      toast.success("Inquiry submitted successfully!");
      setRawShowPopup(false);
      setShowThankYou(true);
      setFormData({ name: "", email: "", phone: "", plotSize: "", requirement: "" });
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <>
      <ThankYouModal
        isOpen={showThankYou}
        onClose={() => setShowThankYou(false)}
      />

      <AnimatePresence>
        {rawShowPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md"
            onClick={() => setRawShowPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 40 }}
              className="bg-white rounded-[2.5rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.3)] max-w-sm w-full p-6 relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Decorative background circle */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-50 rounded-full blur-3xl opacity-60" />

              <button
                onClick={() => setRawShowPopup(false)}
                className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-900 z-10"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-4 relative">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                    <div className="w-5 h-5 border-2 border-white/30 rounded flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-sm" />
                    </div>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight leading-tight">Discuss with Expert</h2>
                </div>
                <p className="text-[12px] text-slate-500 font-medium pl-1">
                  Get personalized guidance for your dream project.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 sm:col-span-1 space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50/80 border border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all text-xs font-medium placeholder:text-slate-400"
                      placeholder="Full name"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1 space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50/80 border border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all text-xs font-medium placeholder:text-slate-400"
                      placeholder="Email address"
                    />
                  </div>

                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Phone *</label>
                    <div className="flex gap-2">
                      <div className="flex items-center px-3 bg-slate-100 border border-slate-100 rounded-xl text-[12px] text-slate-500 font-black">
                        +91
                      </div>
                      <input
                        type="tel"
                        required
                        pattern="[0-9]{10}"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="flex-1 px-4 py-2 bg-slate-50/80 border border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all text-xs font-medium placeholder:text-slate-400"
                        placeholder="10-digit mobile"
                      />
                    </div>
                  </div>

                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Requirement *</label>
                    <textarea
                      required
                      value={formData.requirement}
                      onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50/80 border border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all text-xs font-medium placeholder:text-slate-400 resize-none"
                      rows={1}
                      placeholder="e.g. 3BHK, 1500 sqft Modern House..."
                    />
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-2 p-2 bg-red-50 text-red-600 rounded-xl text-[10px] font-bold border border-red-100"
                  >
                    <AlertCircle size={12} className="shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-black text-xs shadow-xl shadow-blue-500/30 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-70 flex items-center justify-center gap-3 mt-2 group uppercase tracking-widest"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <span>Get Free Consultant</span>
                      <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform">
                        →
                      </div>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 flex items-center justify-center gap-3">
                <div className="flex -space-x-1.5 font-bold">
                  <div className="w-5 h-5 rounded-full bg-slate-200 border-2 border-white" />
                  <div className="w-5 h-5 rounded-full bg-slate-300 border-2 border-white" />
                  <div className="w-5 h-5 rounded-full bg-slate-400 border-2 border-white" />
                </div>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                  100+ Experts Online
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
}
