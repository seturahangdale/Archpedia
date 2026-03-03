"use client";

import { MessageCircle } from "lucide-react";
import { CONTACT_INFO } from "@/lib/constants";

export function WhatsAppFloat() {
  const handleWhatsAppClick = () => {
    const message = encodeURIComponent("Hi, I am interested in Indian ArchPedia designs. Please guide me.");
    window.open(`https://wa.me/${CONTACT_INFO.whatsapp.replace(/[^0-9]/g, "")}?text=${message}`, "_blank");
  };

  return (
    <button
      onClick={handleWhatsAppClick}
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:bg-[#128C7E] hover:scale-110 transition-all duration-300 group"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="w-6 h-6 group-hover:animate-pulse" />
      <span className="absolute -top-2 -right-2 bg-red-500 w-3 h-3 rounded-full border-2 border-white animate-ping"></span>
    </button>
  );
}
