"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, Linkedin } from "lucide-react";
import { useCategoryStore } from "@/store/category-store";
import { useSettingsStore } from "@/store/settings-store";

export function Footer() {
  const { categories } = useCategoryStore();
  const { settings } = useSettingsStore(); // Access globally persisted settings
  const [mounted, setMounted] = useState(false);
  const [currentYear, setCurrentYear] = useState(2024);

  useEffect(() => {
    setMounted(true);
    setCurrentYear(new Date().getFullYear());
  }, []);

  if (!mounted) return null;

  return (
    <footer className="bg-[#020617] text-white border-t border-white/5 overflow-hidden">
      <div className="container mx-auto px-6 py-12 md:py-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">

          {/* Company Info - Full width on mobile */}
          <div className="col-span-2 lg:col-span-1 space-y-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center p-2.5 shadow-2xl ring-1 ring-white/10 transition-transform hover:rotate-3">
                <img src={settings?.siteLogo || '/logo.png'} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="block text-2xl font-black font-outfit tracking-tight leading-none">
                  {settings?.siteName?.split(' ')[0] || 'Indian'}
                </span>
                <span className="block text-lg font-bold font-outfit text-gold-500 tracking-wider">
                  {settings?.siteName?.split(' ')[1] || 'Archpedia'}
                </span>
              </div>
            </div>

            <p className="text-[13px] text-midnight-300 leading-relaxed font-medium max-w-sm">
              {settings?.footerText || "India's premier architectural design destination. Delivering precision-engineered blueprints for modern living spaces across the nation."}
            </p>

            <div className="space-y-4">
              <span className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Follow Our Journey</span>
              <div className="flex gap-3">
                {[
                  { url: settings?.facebookUrl, icon: Facebook, label: 'Facebook' },
                  { url: settings?.instagramUrl, icon: Instagram, label: 'Instagram' },
                  { url: settings?.twitterUrl, icon: Twitter, label: 'Twitter' },
                  { url: settings?.linkedinUrl, icon: Linkedin, label: 'LinkedIn' }
                ].map((social, i) => (
                  <a
                    key={i}
                    href={social.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-white/5 hover:bg-gold-500 rounded-xl flex items-center justify-center transition-all duration-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-gold-500/20 group"
                    aria-label={social.label}
                  >
                    <social.icon className="w-4 h-4 text-midnight-300 group-hover:text-white transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Links - Half width on mobile */}
          <div className="col-span-1 space-y-6">
            <h3 className="text-[11px] font-black text-gold-500 uppercase tracking-[0.3em]">Quick Links</h3>
            <ul className="space-y-4">
              {[
                { href: "/", label: "Home" },
                { href: "/trending", label: "Trending" },
                { href: "/how-it-works", label: "Process" },
                { href: "/order", label: "Full Pack" },
                { href: "/contact", label: "Contact" },
                { href: "/admin", label: "Admin" }
              ].map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-midnight-300 hover:text-white transition-all font-bold flex items-center gap-2 group"
                  >
                    <span className="w-0 h-[1px] bg-gold-500 group-hover:w-3 transition-all duration-300" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories - Half width on mobile */}
          <div className="col-span-1 space-y-6">
            <h3 className="text-[11px] font-black text-gold-500 uppercase tracking-[0.3em]">Chapters</h3>
            <ul className="space-y-4">
              {categories.slice(0, 6).map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="text-[13px] text-midnight-300 hover:text-white transition-all font-bold flex items-center gap-2 group"
                  >
                    <span className="w-0 h-[1px] bg-gold-500 group-hover:w-3 transition-all duration-300" />
                    {category.name.replace('Residenital', 'Residential')}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info - Full width on mobile */}
          <div className="col-span-2 lg:col-span-1 space-y-6">
            <h3 className="text-[11px] font-black text-gold-500 uppercase tracking-[0.3em]">Get In Touch</h3>
            <div className="space-y-1">
              <a
                href={`tel:${settings?.contactPhone || '+91 98765 43210'}`}
                className="block text-xl font-black text-white hover:text-gold-500 transition-colors tracking-tight"
              >
                {settings?.contactPhone || '+91 98765 43210'}
              </a>
              <a
                href={`mailto:${settings?.contactEmail || 'hello@indianarchpedia.com'}`}
                className="block text-[13px] text-midnight-400 hover:text-gold-500 transition-colors font-bold"
              >
                {settings?.contactEmail || 'hello@indianarchpedia.com'}
              </a>
            </div>

            <div className="pt-4 flex items-start gap-3 group">
              <div className="p-2.5 bg-white/5 rounded-xl text-gold-500 group-hover:bg-gold-500 group-hover:text-white transition-all">
                <MapPin size={16} />
              </div>
              <span className="text-[12px] text-midnight-400 font-medium leading-relaxed group-hover:text-midnight-200 transition-colors italic">
                {settings?.address || 'Architecture Hub, BKC, Mumbai'}
              </span>
            </div>

            <div className="pt-6">
              <div className="p-1 px-4 bg-gold-500/10 border border-gold-500/20 rounded-full inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-black text-gold-500 uppercase tracking-widest">Support Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 md:mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-[11px] text-midnight-500 font-bold uppercase tracking-[0.2em] order-2 md:order-1">
            © {currentYear} {settings.siteName}. All Rights Reserved.
          </p>

          <div className="flex items-center gap-8 order-1 md:order-2">
            {[
              { label: 'Privacy Policy', path: '/privacy' },
              { label: 'Terms of Service', path: '/terms' }
            ].map(item => (
              <Link key={item.path} href={item.path} className="text-[10px] font-black text-midnight-600 hover:text-gold-500 transition-colors uppercase tracking-widest">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
