"use client";

import { motion } from "framer-motion";
import { Download, CheckCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useProjectStore } from "@/store/project-store";
import { useEffect } from "react";
import { getImageUrl } from "@/lib/api/config";

export default function FreeSamplePage() {
  const { projects, fetchProjects, loading } = useProjectStore();

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Use featured/trending or explicitly "free" marked projects from API
  // For now, we'll take top 3 featured designs as samples
  const sampleProjects = projects.filter(p => p.isFeatured).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      {/* Page Hero */}
      <div className="relative h-64 bg-gradient-to-r from-green-600 to-emerald-600">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative container mx-auto px-4 h-full flex flex-col justify-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="heading-1 text-white mb-4"
          >
            Free Sample Designs
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="body-large text-white/90"
          >
            Try our designs for free - Download watermarked samples
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* What You Get Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-8 shadow-lg mb-12"
        >
          <h2 className="heading-2 mb-6">What&apos;s Included in Free Samples</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-1">Watermarked PDFs</h3>
                <p className="text-sm text-muted-foreground">View complete floor plans with watermark</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-1">3D Preview</h3>
                <p className="text-sm text-muted-foreground">See 3D elevation renders</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-1">Design Specs</h3>
                <p className="text-sm text-muted-foreground">View project specifications</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-1">No Sign-up Required</h3>
                <p className="text-sm text-muted-foreground">Download instantly</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Free Sample Projects */}
        <h2 className="heading-2 mb-8">Available Free Samples</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {sampleProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl overflow-hidden shadow-lg"
            >
              <div className="relative w-full aspect-[4/3]">
                <Image
                  src={getImageUrl(project.images?.main)}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                  priority={index === 0}
                />
              </div>
              <div className="p-6">
                <div className="mb-2">
                  <span className="text-xs font-medium text-muted-foreground">{project.code}</span>
                  <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">FREE</span>
                </div>
                <h3 className="heading-4 mb-2">{project.title}</h3>
                <p className="text-sm text-muted-foreground mb-2">{project.description}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span>{project.plotSize}</span>
                  <span>•</span>
                  <span>{project.floors} Floors</span>
                  <span>•</span>
                  <span>{project.facing}</span>
                </div>
                <button className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Sample
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Upgrade CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-primary to-royal-blue-800 rounded-2xl p-12 text-center text-white"
        >
          <h2 className="heading-2 mb-4">Want Full Access?</h2>
          <p className="body-large mb-8 text-white/90 max-w-2xl mx-auto">
            Upgrade to our Full Pack and get 1000+ editable CAD files, 3D models, and unlimited revisions
          </p>
          <Link
            href="/order"
            className="inline-flex items-center gap-2 bg-white text-primary px-8 py-4 rounded-lg font-bold text-lg hover:bg-white/90 transition-all hover:scale-105"
          >
            Upgrade to Full Pack
            <ArrowRight className="w-6 h-6" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
