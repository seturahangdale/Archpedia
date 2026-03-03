"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Share2, Heart, ChevronLeft, ChevronRight, Compass, Layers, Home, FileCode, FileBox, Image as ImageIcon, FolderOpen, X, Maximize2 } from "lucide-react";
import Image from "next/image";
import { Project } from "@/types";
import Link from "next/link";
import { useProjectStore } from "@/store/project-store";
import { useSavedStore } from "@/store/saved-store";
import { getImageUrl } from "@/lib/api/config";
import { Portal } from "@/components/portal";
import toast from "react-hot-toast";

interface ProjectDetailClientProps {
  project: Project;
}

export function ProjectDetailClient({ project }: ProjectDetailClientProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const { toggleSaved, isSaved } = useSavedStore();
  const { getVisibleProjects } = useProjectStore();
  const saved = isSaved(project.id);

  // Group ALL images for a main gallery
  const galleryImages = [
    project.imagePath || project.images.main,
    ...(project.images.interior || []),
    ...(project.images.siteView || []),
    ...(project.images.elevation3D || []),
    ...(project.images.floorPlan3D || []),
    ...(project.images.floorPlan || [])
  ].filter(Boolean) as string[];

  // Group images for "Views" section
  const viewImages = galleryImages.slice(1);

  const relatedProjects = getVisibleProjects().filter(
    p => p.category === project.category && p.id !== project.id
  ).slice(0, 4);

  const handleSave = () => {
    toggleSaved(project);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: project.title,
        text: project.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleDownload = async (fileUrl: string | undefined, fileName: string) => {
    if (!fileUrl) {
      toast.error("File path is not available.");
      return;
    }

    const toastId = toast.loading(`Preparing ${fileName} for download...`);
    try {
      const fullUrl = getImageUrl(fileUrl);
      const response = await fetch(fullUrl);

      if (!response.ok) throw new Error("File not found on server");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`${fileName} downloaded successfully!`, { id: toastId });
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Failed to download file. Please try again later.", { id: toastId });
    }
  };

  return (
    <>
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Breadcrumb - Folder Path Style */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8 font-mono bg-white p-3 rounded-lg border border-slate-200 shadow-sm inline-flex">
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home size={14} /> Design Library
            </Link>
            <span className="text-slate-300">/</span>
            <Link href={`/category/${project.category.toLowerCase()}`} className="hover:text-primary flex items-center gap-1">
              <FolderOpen size={14} /> {project.category}
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-semibold flex items-center gap-1">
              <FolderOpen size={14} className="text-blue-500 fill-blue-100" /> {project.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content - Folder Sections */}
            <div className="lg:col-span-2 space-y-8">

              {/* Project Header */}
              <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                  <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2 truncate">{project.title}</h1>
                    <p className="text-sm sm:text-base text-slate-500">{project.description}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {project.isTrending && <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-[10px] sm:text-xs font-semibold whitespace-nowrap">Trending</span>}
                    {project.isLoved && <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-[10px] sm:text-xs font-semibold whitespace-nowrap">Most Loved</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Plot Size</div>
                    <div className="font-semibold text-slate-700">{project.plotSize || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Floors</div>
                    <div className="font-semibold text-slate-700">{project.floors || 0}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Facing</div>
                    <div className="font-semibold text-slate-700">{project.facing || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Style</div>
                    <div className="font-semibold text-slate-700">{project.style || 'Modern'}</div>
                  </div>
                </div>
              </div>

              {/* FOLDER SECTIONS */}

              {/* 1. CAD Files */}
              <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                    <FileCode size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">CAD Files</h2>
                    <p className="text-xs text-slate-500">Architectural drawings and layouts (.dwg)</p>
                  </div>
                </div>
                <div className="p-6">
                  {project.cadFile ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200 group hover:border-blue-300 transition-colors">
                      <div className="flex items-center gap-3 text-left min-w-0">
                        <FileCode className="text-slate-400 group-hover:text-blue-500 transition-colors shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-700 group-hover:text-blue-700 transition-colors truncate max-w-[220px] sm:max-w-xs text-sm sm:text-base">
                            {project.cadFile.includes('drive.google.com') ? 'Project_CAD_File.dwg' : (project.cadFile.split('/').pop()?.split('?')[0] || 'Project_CAD_File.dwg')}
                          </div>
                          <div className="text-[10px] sm:text-xs text-slate-400">AutoCAD Drawing</div>
                        </div>
                      </div>
                      <button
                        onClick={() => project.cadFile && handleDownload(project.cadFile, project.cadFile.split('/').pop()?.split('?')[0] || 'Project_CAD_File.dwg')}
                        className="w-full sm:w-auto px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-md text-sm font-medium hover:bg-slate-50 hover:text-blue-600 transition-colors text-center"
                      >
                        Download
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-400 italic bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                      No CAD files available for preview.
                    </div>
                  )}
                </div>
              </section>

              {/* 2. Max Files */}
              <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                  <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                    <FileBox size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">Max Files</h2>
                    <p className="text-xs text-slate-500">3D Models and Source Files (.max)</p>
                  </div>
                </div>
                <div className="p-6">
                  {project.maxFile ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200 group hover:border-orange-300 transition-colors">
                      <div className="flex items-center gap-3 text-left min-w-0">
                        <FileBox className="text-slate-400 group-hover:text-orange-500 transition-colors shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-700 group-hover:text-orange-700 transition-colors truncate max-w-[220px] sm:max-w-xs text-sm sm:text-base">
                            {project.maxFile.includes('drive.google.com') ? '3D_Model_Source.max' : (project.maxFile.split('/').pop()?.split('?')[0] || '3D_Model_Source.max')}
                          </div>
                          <div className="text-[10px] sm:text-xs text-slate-400">3ds Max File</div>
                        </div>
                      </div>
                      <button
                        onClick={() => project.maxFile && handleDownload(project.maxFile, project.maxFile.split('/').pop()?.split('?')[0] || '3D_Model_Source.max')}
                        className="w-full sm:w-auto px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-md text-sm font-medium hover:bg-slate-50 hover:text-orange-600 transition-colors text-center"
                      >
                        Download
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-400 italic bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                      No Max files available for preview.
                    </div>
                  )}
                </div>
              </section>

              {/* 3. Downloadable Samples (Public) */}
              <section className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 shadow-sm overflow-hidden">
                <div className="bg-blue-600/5 px-6 py-4 border-b border-blue-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600 text-white rounded-lg">
                      <Download size={20} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-800">Public Samples</h2>
                      <p className="text-xs text-slate-500">Download sample plans for quality verification</p>
                    </div>
                  </div>
                  {project.sampleFile && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-md uppercase">Available</span>
                  )}
                </div>
                <div className="p-6">
                  {project.sampleFile ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4 justify-between p-4 bg-white rounded-lg border border-blue-100 shadow-sm group">
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 shrink-0">
                          <FileCode size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-700 truncate max-w-[200px] sm:max-w-xs text-sm sm:text-base">
                            {project.sampleFile.includes('drive.google.com') ? 'Project_Sample_File.pdf' : (project.sampleFile.split('/').pop()?.split('?')[0] || 'Project_Sample_File.pdf')}
                          </div>
                          <div className="text-[10px] sm:text-xs text-slate-400">Verification Sample File</div>
                        </div>
                      </div>
                      <button
                        onClick={() => project.sampleFile && handleDownload(project.sampleFile, project.sampleFile.split('/').pop()?.split('?')[0] || 'Project_Sample_File.pdf')}
                        className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition shadow-md flex items-center justify-center gap-2"
                      >
                        <Download size={16} />
                        Download Sample
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-slate-500 bg-white/50 rounded-lg border border-dashed border-slate-200">
                      <p className="text-sm font-medium mb-1">Sample files are being uploaded for this project.</p>
                      <p className="text-xs">Contact us for immediate sample verification.</p>
                    </div>
                  )}
                </div>
              </section>

              {/* 4. Elevation */}
              <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                  <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                    <ImageIcon size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">Elevation</h2>
                    <p className="text-xs text-slate-500">Front and Side Visuals</p>
                  </div>
                </div>
                <div className="p-6">
                  {project.images.elevation3D && project.images.elevation3D.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {project.images.elevation3D.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden border border-slate-200 group cursor-pointer"
                          onClick={() => {
                            setCurrentImageIndex(galleryImages.indexOf(img));
                            setIsLightboxOpen(true);
                          }}
                        >
                          <img
                            src={getImageUrl(img)}
                            alt={`Elevation ${idx + 1}`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <Maximize2 className="text-white w-8 h-8" />
                          </div>
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-400 italic bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                      No Elevation images uploaded.
                    </div>
                  )}
                </div>
              </section>

              {/* 4. Views */}
              <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                    <Layers size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">Views</h2>
                    <p className="text-xs text-slate-500">Interior, Site, and Perspective Views</p>
                  </div>
                </div>
                <div className="p-6">
                  {viewImages.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {viewImages.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden border border-slate-200 group cursor-pointer"
                          onClick={() => {
                            setCurrentImageIndex(galleryImages.indexOf(img));
                            setIsLightboxOpen(true);
                          }}
                        >
                          <img
                            src={getImageUrl(img)}
                            alt={`View ${idx + 1}`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <Maximize2 className="text-white w-8 h-8" />
                          </div>
                          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 text-white text-[10px] rounded uppercase tracking-wide backdrop-blur-sm group-hover:hidden">
                            View {idx + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-400 italic bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                      No additional views available.
                    </div>
                  )}
                </div>
              </section>

            </div>

            {/* Sidebar - Actions & Main Preview */}
            <div className="lg:col-span-1 space-y-6">

              {/* Primary Action Card */}
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm sticky top-24">
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 mb-6 relative border border-slate-200 group">
                  <img
                    src={getImageUrl(galleryImages[currentImageIndex])}
                    alt="Project Preview"
                    className="w-full h-full object-cover cursor-pointer"
                    onClick={() => setIsLightboxOpen(true)}
                  />

                  {galleryImages.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex(prev => (prev === 0 ? galleryImages.length - 1 : prev - 1))}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex(prev => (prev === galleryImages.length - 1 ? 0 : prev + 1))}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <ChevronRight size={20} />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/70 text-white text-[10px] font-bold rounded-full">
                        {currentImageIndex + 1} / {galleryImages.length}
                      </div>
                    </>
                  )}

                  <div className="absolute top-3 left-3 px-3 py-1 bg-black/70 text-white text-xs font-semibold rounded-full backdrop-blur-md">
                    Project Preview
                  </div>
                </div>

                <div className="space-y-3 mb-6">

                  <button className="w-full flex items-center justify-center gap-2 bg-white text-slate-900 border border-slate-300 py-3 rounded-lg font-semibold hover:bg-slate-50 transition-all">
                    Customize Design
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleSave}
                    className={`py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${saved
                      ? "bg-pink-50 text-pink-600 border border-pink-200"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                  >
                    <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
                    {saved ? "Saved" : "Save"}
                  </button>
                  <button
                    onClick={handleShare}
                    className="py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>


              </div>

            </div>
          </div>

          {/* Related Projects - Same Category */}
          {relatedProjects.length > 0 && (
            <div className="mt-20 pt-10 border-t border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-8">More in {project.category}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProjects.map((relatedProject) => (
                  <Link key={relatedProject.id} href={`/projects/${relatedProject.id}`} className="group block">
                    <div className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all">
                      <div className="relative w-full aspect-[4/3] bg-slate-100">
                        <Image
                          src={getImageUrl(relatedProject.imagePath || relatedProject.images.main)}
                          alt={relatedProject.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-slate-900 mb-1 truncate group-hover:text-blue-600 transition-colors">{relatedProject.title}</h3>
                        <p className="text-xs text-slate-500">{relatedProject.plotSize || 'Standard Plot'}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <Portal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9999] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
              onClick={() => setIsLightboxOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative max-w-5xl w-full bg-white rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden p-2"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close button inside modal - Premium Style */}
                <button
                  onClick={() => setIsLightboxOpen(false)}
                  className="absolute top-4 right-4 z-20 text-slate-500 hover:text-slate-900 p-2.5 bg-white/90 hover:bg-white rounded-full transition-all shadow-xl border border-slate-100 active:scale-90"
                >
                  <X size={22} />
                </button>

                <div className="relative aspect-[16/10] sm:aspect-[16/9] bg-slate-50 rounded-xl sm:rounded-2xl overflow-hidden group">
                  <img
                    src={getImageUrl(galleryImages[currentImageIndex])}
                    alt="Project Preview Full"
                    className="w-full h-full object-contain"
                  />

                  {galleryImages.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex(prev => (prev === 0 ? galleryImages.length - 1 : prev - 1))}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 p-3 bg-white/90 hover:bg-white rounded-full transition-all shadow-lg z-10 opacity-0 group-hover:opacity-100 active:scale-95"
                      >
                        <ChevronLeft size={28} />
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex(prev => (prev === galleryImages.length - 1 ? 0 : prev + 1))}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 p-3 bg-white/90 hover:bg-white rounded-full transition-all shadow-lg z-10 opacity-0 group-hover:opacity-100 active:scale-95"
                      >
                        <ChevronRight size={28} />
                      </button>
                    </>
                  )}
                </div>

                <div className="p-5 flex items-center justify-between bg-white">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-primary font-black uppercase tracking-widest mb-1">Architecture Preview</span>
                    <div className="text-base sm:text-lg font-bold text-slate-900 truncate max-w-[200px] sm:max-w-md">
                      {project.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="px-4 py-1.5 bg-slate-100 text-slate-600 text-[11px] font-black rounded-full shadow-inner">
                      {currentImageIndex + 1} <span className="text-slate-300 mx-1">/</span> {galleryImages.length}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </Portal>
        )}
      </AnimatePresence>
    </>
  );
}