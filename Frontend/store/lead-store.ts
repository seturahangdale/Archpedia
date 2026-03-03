import { create } from "zustand";
import { LeadForm } from "@/types";

interface LeadStore {
  leads: LeadForm[];
  popupShown: boolean;
  addLead: (lead: Omit<LeadForm, "timestamp">) => void;
  setPopupShown: (shown: boolean) => void;
}

export const useLeadStore = create<LeadStore>((set) => ({
  leads: [],
  popupShown: false,
  addLead: (lead) =>
    set((state) => ({
      leads: [
        ...state.leads,
        {
          ...lead,
          timestamp: new Date().toISOString(),
        },
      ],
    })),
  setPopupShown: (shown) => set({ popupShown: shown }),
}));
