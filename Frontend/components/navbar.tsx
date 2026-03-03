"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, Heart, Search } from "lucide-react";
import { useSavedStore } from "@/store/saved-store";
import { useCategoryStore } from "@/store/category-store";
import { useSettingsStore } from "@/store/settings-store";
import { getImageUrl } from "@/lib/api/config";

export function Navbar() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { savedProjects } = useSavedStore();
  const { categories } = useCategoryStore();
  const { settings } = useSettingsStore();

  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    // Check initial scroll position
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <motion.nav
      initial={false}
      animate={{
        backgroundColor: isScrolled ? "rgba(255,255,255,0.98)" : "rgba(255,255,255,0.6)",
        borderBottomColor: isScrolled ? "rgba(226,232,240,0.8)" : "rgba(255,255,255,0.2)",
        boxShadow: isScrolled
          ? "0 10px 40px -10px rgba(0,0,0,0.1)"
          : "0 4px 20px -5px rgba(0,0,0,0.05)",
      }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 w-full z-[999] border-b backdrop-blur-2xl"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-28">

          {/* Logo with smart visibility */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <Image
              src={settings?.siteLogo || "/logo.png"}
              alt={`${settings?.siteName || "Indian Archpedia"} Logo`}
              width={400}
              height={200}
              className="h-[60px] lg:h-[100px] w-auto object-contain transition-all duration-500 group-hover:scale-105"
              priority
              quality={100}
              style={{
                maxWidth: 220,
                filter: isScrolled
                  ? "none"
                  : "drop-shadow(0 0 12px rgba(255,184,0,0.2)) brightness(1)",
              }}
            />
          </Link>

          {/* Global Search Bar */}
          <div className="hidden xl:block flex-1 max-w-md mx-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  router.push(`/explore?keyword=${encodeURIComponent(searchQuery)}`);
                  setSearchQuery("");
                }
              }}
              className="relative group"
            >
              <Search
                className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-all duration-300 group-focus-within:text-gold-500 text-midnight-400`}
              />
              <input
                type="text"
                placeholder="Search designs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-11 pr-4 py-2.5 backdrop-blur-md border rounded-xl focus:outline-none focus:border-gold-500/50 focus:ring-8 focus:ring-gold-500/5 transition-all text-sm font-medium shadow-sm hover:shadow-md bg-white/40 border-slate-200 placeholder:text-midnight-400 text-midnight-800 focus:bg-white/80`}
              />
            </form>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-8">
            {["Home", "Trending", "How It Works", "Contact"].map((item) => {
              const href =
                item === "Home"
                  ? "/"
                  : item === "How It Works"
                    ? "/how-it-works"
                    : `/${item.toLowerCase()}`;
              return (
                <Link
                  key={item}
                  href={href}
                  className={`body-base font-bold transition-all hover:scale-105 active:scale-95 hover:text-gold-600 text-midnight-900`}
                >
                  {item}
                </Link>
              );
            })}

            {/* Order CTA Button */}
            <Link
              href="/order"
              className="body-base font-black transition-all hover:scale-105 active:scale-95 px-4 py-2 rounded-xl bg-gold-500 text-midnight-950 hover:bg-gold-400 shadow-md shadow-gold-500/30 uppercase tracking-wide"
            >
              Order
            </Link>

            {/* Categories Mega Menu */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("categories")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                className={`flex items-center gap-1.5 body-base font-bold transition-all group py-2 hover:text-gold-600 text-midnight-900`}
              >
                Categories
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${openDropdown === "categories" ? "rotate-180" : ""
                    }`}
                />
              </button>

              <AnimatePresence>
                {openDropdown === "categories" && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.98 }}
                    className="absolute top-full right-0 mt-3 w-[min(1000px,calc(100vw-2rem))] bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_20px_70px_-10px_rgba(0,0,0,0.25)] z-[9999] overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-gold-200/20 blur-[80px] rounded-full pointer-events-none" />
                    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-indigo-200/20 blur-[80px] rounded-full pointer-events-none" />

                    <div className="relative grid grid-cols-4 gap-x-8 gap-y-10">
                      {categories.map((category) => (
                        <div key={category.id} className="group/cat space-y-3">
                          <Link
                            href={`/category/${category.slug}`}
                            className="flex items-center gap-2 font-black text-midnight-950 hover:text-gold-600 transition-all duration-300 group-hover/cat:translate-x-1"
                          >
                            <span className="w-2 h-2 rounded-full bg-gold-500 group-hover/cat:scale-125 transition-transform" />
                            <span className="text-base uppercase tracking-wider">
                              {category.name}
                            </span>
                          </Link>

                          {category.subcategories &&
                            category.subcategories.length > 0 && (
                              <div className="flex flex-col space-y-1.5 border-l-2 border-slate-100 pl-4 ml-1">
                                {category.subcategories.slice(0, 5).map((sub) => (
                                  <Link
                                    key={sub.id}
                                    href={`/category/${category.slug}/${sub.slug}`}
                                    className="text-sm font-medium text-midnight-500 hover:text-gold-500 hover:translate-x-1 transition-all"
                                  >
                                    {sub.name}
                                  </Link>
                                ))}
                                {category.subcategories.length > 5 && (
                                  <Link
                                    href={`/category/${category.slug}`}
                                    className="text-[10px] font-black uppercase text-gold-600 hover:text-gold-700 tracking-widest pt-1 flex items-center gap-1"
                                  >
                                    View All <span className="text-base">+</span>
                                  </Link>
                                )}
                              </div>
                            )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">
                        Explore {categories.length} Architectural Chapters
                      </p>
                      <Link
                        href="/explore"
                        className="text-xs font-black text-midnight-900 hover:text-gold-600 transition-colors uppercase tracking-widest flex items-center gap-2"
                      >
                        View Complete Library
                        <div className="w-5 h-5 rounded-full bg-midnight-950 text-white flex items-center justify-center text-[10px] hover:bg-gold-500 transition-colors">
                          →
                        </div>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Saved Button */}
            <Link
              href="/saved"
              className={`relative body-base font-bold transition-all flex items-center gap-2 px-5 py-2.5 rounded-xl hover:text-gold-600 shadow-sm text-midnight-900 bg-white/60 border border-slate-200/50 hover:bg-gold-50/50 hover:border-gold-200`}
            >
              <Heart className="w-4 h-4" />
              Saved
              {savedProjects.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-red-500/40 animate-pulse">
                  {savedProjects.length}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Right — Order shortcut + Hamburger */}
          <div className="lg:hidden flex items-center gap-2">
            <Link
              href="/order"
              className="px-3 py-1.5 rounded-lg bg-gold-500 text-midnight-950 font-black text-xs uppercase tracking-wide"
            >
              Order
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-midnight-950 text-white border border-midnight-800 shadow-md transition-all active:scale-95"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>{/* end flex row */}

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden overflow-hidden bg-white/98 backdrop-blur-2xl border-t border-slate-100"
            >
              <div className="py-6 px-4 space-y-6 max-h-[85vh] overflow-y-auto no-scrollbar">

                {/* Mobile Search - More Integrated */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim()) {
                      router.push(`/explore?keyword=${encodeURIComponent(searchQuery)}`);
                      setSearchQuery("");
                      setIsOpen(false);
                    }
                  }}
                  className="relative group"
                >
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-gold-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search premium designs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-gold-500/50 transition-all text-sm font-medium focus:bg-white shadow-sm"
                  />
                </form>

                {/* Primary Nav */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    className="flex-none px-6 py-2.5 bg-slate-900 text-white rounded-full text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-200"
                  >
                    Home
                  </Link>
                  {["Trending", "How It Works", "Contact"].map((item) => (
                    <Link
                      key={item}
                      href={item === "How It Works" ? "/how-it-works" : `/${item.toLowerCase()}`}
                      onClick={() => setIsOpen(false)}
                      className="flex-none px-6 py-2.5 bg-slate-50 text-slate-500 rounded-full text-xs font-black uppercase tracking-widest border border-slate-100 hover:bg-slate-100 transition-all"
                    >
                      {item}
                    </Link>
                  ))}
                </div>

                {/* Categories Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-gold-600 uppercase tracking-[0.3em]">Explore Library</span>
                    <div className="flex-1 h-[1px] bg-slate-100" />
                  </div>

                  <div className="space-y-3">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="group bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:border-gold-200 transition-all"
                      >
                        <div className="flex items-center p-3 gap-4">
                          {/* Category Thumbnail */}
                          <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-50">
                            <img
                              src={getImageUrl(cat.imagePath)}
                              alt={cat.name}
                              className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all"
                            />
                          </div>

                          <Link
                            href={`/category/${cat.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="flex-1"
                          >
                            <h4 className="text-[11px] font-black text-midnight-950 uppercase tracking-wider mb-0.5">
                              {cat.name.replace(/Residenital/i, "Residential")}
                            </h4>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">
                              {cat.subcategories?.length || 0} Specialties
                            </span>
                          </Link>

                          <div className="flex items-center gap-2">
                            <Link
                              href={`/category/${cat.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-gold-500 hover:text-white transition-all"
                            >
                              <ChevronDown size={14} className="-rotate-90" />
                            </Link>
                          </div>
                        </div>

                        {/* Optional small chips for subcats if they fit nicely */}
                        {cat.subcategories && cat.subcategories.length > 0 && (
                          <div className="px-3 pb-3 flex flex-wrap gap-1.5">
                            {cat.subcategories.slice(0, 4).map((sub) => (
                              <Link
                                key={sub.id}
                                href={`/category/${cat.slug}/${sub.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="text-[9px] font-bold text-slate-500 bg-slate-50 hover:bg-gold-50 hover:text-gold-600 px-2.5 py-1.5 rounded-lg border border-slate-100 transition-all uppercase tracking-wide"
                              >
                                {sub.name}
                              </Link>
                            ))}
                            {cat.subcategories.length > 4 && (
                              <Link
                                href={`/category/${cat.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="text-[9px] font-black text-gold-600 px-2 py-1.5 uppercase tracking-wide"
                              >
                                +{cat.subcategories.length - 4} More
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Quick Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    href="/order"
                    onClick={() => setIsOpen(false)}
                    className="col-span-2 flex items-center justify-center gap-3 py-4 rounded-2xl bg-gold-500 shadow-xl shadow-gold-500/30 active:scale-[0.98] transition-all "
                  >
                    <span className="text-xs font-black text-midnight-950 uppercase tracking-[0.2em] pt-0.5">Place Design Order</span>
                    <div className="w-6 h-6 rounded-full bg-midnight-950/10 flex items-center justify-center">→</div>
                  </Link>

                  <Link
                    href="/saved"
                    onClick={() => setIsOpen(false)}
                    className="flex flex-col items-center justify-center py-4 rounded-2xl bg-white border border-slate-100 shadow-sm active:scale-[0.98] transition-all group"
                  >
                    <Heart className={`w-5 h-5 mb-1.5 transition-colors ${savedProjects.length > 0 ? "text-red-500 fill-red-500" : "text-slate-300 group-hover:text-red-500"}`} />
                    <span className="text-[9px] font-black text-midnight-950 uppercase tracking-widest leading-none">
                      Saved ({savedProjects.length})
                    </span>
                  </Link>

                  <Link
                    href="/contact"
                    onClick={() => setIsOpen(false)}
                    className="flex flex-col items-center justify-center py-4 rounded-2xl bg-slate-900 border border-slate-900 shadow-lg shadow-slate-200 active:scale-[0.98] transition-all"
                  >
                    <div className="w-5 h-5 mb-1.5 rounded-full bg-white/10 flex items-center justify-center">
                      <Search className="w-3 h-3 text-gold-500" />
                    </div>
                    <span className="text-[9px] font-black text-white uppercase tracking-widest leading-none">
                      Help Center
                    </span>
                  </Link>
                </div>

                <div className="text-center pt-4 pb-2">
                  <p className="text-[10px] text-slate-300 font-bold uppercase tracking-[0.3em]">
                    © 2024 Indian Archpedia
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
