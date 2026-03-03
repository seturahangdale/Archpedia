"use client";

import { motion } from "framer-motion";
import { Shield, Lock, Eye, FileText, ChevronRight } from "lucide-react";

export default function PrivacyPage() {
    const sections = [
        {
            title: "Data We Collect",
            icon: Eye,
            content: "When you interact with Indian Archpedia, we collect information you provide directly to us through our contact forms, WhatsApp integrations, and lead popups. This typically includes your name, email address, phone number, and architectural requirements (plot size, BHK, etc.)."
        },
        {
            title: "How We Use Your Information",
            icon: FileText,
            content: "We use your data strictly to provide architectural consulting, process your design inquiries, and deliver our design catalogs. Your phone number is used for WhatsApp-based status updates and direct project discussions."
        },
        {
            title: "Security Measures",
            icon: Shield,
            content: "We implement robust security protocols to protect your personal data and architectural selections. Our database handles your information with industry-standard encryption, ensuring that project details shared with us remain confidential."
        },
        {
            title: "Design Confidentiality",
            icon: Lock,
            content: "Any customizations or specific requirements discussed for your dream project are kept private. Indian Archpedia does not sell customer information or project-specific data to third-party marketing companies."
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20 relative overflow-hidden">
            {/* Background Structural Lines */}
            <div className="absolute top-0 left-1/4 w-px h-full bg-slate-200/50" />
            <div className="absolute top-0 right-1/4 w-px h-full bg-slate-200/50" />

            <div className="container mx-auto px-6 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl mx-auto"
                >
                    {/* Header */}
                    <div className="mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold-500/10 border border-gold-500/20 rounded-full text-gold-600 text-[10px] font-black uppercase tracking-widest mb-6">
                            Legal Document / v1.0
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black text-midnight-950 font-outfit tracking-tighter uppercase leading-[0.9]">
                            Privacy <span className="text-gold-500">Policy</span>
                        </h1>
                        <p className="mt-8 text-lg text-midnight-500 font-medium leading-relaxed opacity-70">
                            This policy describes how Indian Archpedia collects, uses, and protects your information. Our primary goal is to ensure a secure and transparent experience as you explore our design library.
                        </p>
                    </div>

                    {/* Content Sections */}
                    <div className="space-y-12">
                        {sections.map((section, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="group p-8 bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:border-gold-500/30 transition-all"
                            >
                                <div className="flex items-start gap-6">
                                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-gold-500 group-hover:bg-gold-500 group-hover:text-white transition-all">
                                        <section.icon size={24} />
                                    </div>
                                    <div className="flex-1">
                                        <h2 className="text-xl font-black text-midnight-950 uppercase tracking-wide mb-3">{section.title}</h2>
                                        <p className="text-slate-500 font-medium leading-relaxed italic">{section.content}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Contact Support */}
                    <div className="mt-20 p-10 bg-midnight-950 rounded-[3rem] text-center text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-gold-500/10 blur-[80px] rounded-full" />
                        <h3 className="text-2xl font-black font-outfit uppercase tracking-wider mb-4">Have Questions?</h3>
                        <p className="text-midnight-300 font-medium mb-8 max-w-sm mx-auto">If you have any queries regarding our privacy protocols, feel free to contact our legal team.</p>
                        <a
                            href="mailto:support@indianarchpedia.com"
                            className="inline-flex items-center gap-3 px-8 py-4 bg-gold-500 text-midnight-950 font-black text-xs uppercase tracking-widest rounded-xl hover:bg-gold-400 transition-all active:scale-95"
                        >
                            Contact Support <ChevronRight size={16} />
                        </a>
                    </div>

                    <div className="mt-12 text-center">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
                            © 2024 Indian Archpedia Legal Systems
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
