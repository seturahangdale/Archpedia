import { useEffect, useState } from "react";
import { useLeadStore } from "@/store/lead-store";

export function usePopupTrigger() {
  const [showPopup, setShowPopup] = useState(false);
  const { popupShown, setPopupShown } = useLeadStore();

  useEffect(() => {
    if (popupShown) return;

    // Show popup after 5 seconds
    const timeoutId = setTimeout(() => {
      setShowPopup(true);
      setPopupShown(true);
    }, 5000);

    // Show popup on 30% scroll
    const handleScroll = () => {
      const scrollPercentage = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
      if (scrollPercentage > 30 && !popupShown) {
        setShowPopup(true);
        setPopupShown(true);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [popupShown, setPopupShown]);

  return { showPopup, setShowPopup };
}
