"use client";

import { motion } from "framer-motion";
import { Gavel, HardHat, FileBadge, Ban, Download, CheckCircle2 } from "lucide-react";

export default function TermsPage() {
    const terms = [
        {
            title: "Intellectual Property",
            icon: FileBadge,
            content: "All architectural designs, 3D models, and construction blueprints on this platform are the exclusive intellectual property of Indian Archpedia. Purchase of a design grants a one-time construction license for a single site unless otherwise stated."
        },
        {
            title: "Usage Limitations",
            icon: Ban,
            content: "The CAD (.dwg) and Max (.max) files provided are for private use only. Commercial redistribution, reselling, or public broadcasting of these designs without explicit written consent is strictly prohibited and subject to legal action."
        },
        {
            title: "Design Verification",
            icon: HardHat,
            content: "While our designs follow professional architectural standards, they must be verified by a local structural engineer or licensed architect prior to construction to ensure compliance with local building codes, soil conditions, and municipal regulations."
        },
        {
            title: "Digital Delivery & Refunds",
            icon: Download,
            content: "Full design libraries (1000+ projects) are delivered via offline storage (Pen Drive). Due to the digital nature of the CAD/3D source files, we maintain a no-refund policy once the files have been delivered/accessed."
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20 relative overflow-hidden">
            {/* Background Structural Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />

            <div className="container mx-auto px-6 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl mx-auto"
                >
                    {/* Header */}
                    <div className="mb-16 border-l-8 border-gold-500 pl-8">
                        <h1 className="text-5xl md:text-7xl font-black text-midnight-950 font-outfit tracking-tighter uppercase leading-[0.85]">
                            Terms of <span className="text-gold-500">Service</span>
                        </h1>
                        <p className="mt-8 text-lg text-midnight-500 font-medium leading-relaxed opacity-70">
                            Please read these terms carefully before accessing our architectural database. By using Indian Archpedia, you agree to abide by the legal framework protecting our professional designs.
                        </p>
                    </div>

                    {/* Core Terms List */}
                    <div className="grid gap-6">
                        {terms.map((term, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 relative group overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-8 text-slate-100 group-hover:text-gold-100 transition-colors">
                                    <term.icon size={120} />
                                </div>

                                <div className="relative">
                                    <div className="flex items-center gap-3 mb-4">
                                        <CheckCircle2 size={24} className="text-gold-500" />
                                        <h2 className="text-2xl font-black text-midnight-950 uppercase tracking-wide">{term.title}</h2>
                                    </div>
                                    <p className="text-slate-500 text-lg font-medium leading-relaxed italic max-w-2xl">
                                        {term.content}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Legal Badge */}
                    <div className="mt-16 bg-midnight-950 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gold-500 rounded-2xl flex items-center justify-center text-midnight-950 shadow-lg shadow-gold-500/20">
                                <Gavel size={24} />
                            </div>
                            <div>
                                <span className="block text-white font-black uppercase tracking-widest text-sm">Binding Agreement</span>
                                <span className="text-midnight-400 text-xs font-medium">Violations are subject to copyright law protection.</span>
                            </div>
                        </div>
                        <p className="text-[10px] text-midnight-500 font-bold uppercase tracking-[0.4em]">
                            Last Updated: March 2024
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
