import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Project } from "@/types";

interface SavedStore {
  savedProjects: Project[];
  toggleSaved: (project: Project) => void;
  isSaved: (projectId: string) => boolean;
}

export const useSavedStore = create<SavedStore>()(
  persist(
    (set, get) => ({
      savedProjects: [],
      toggleSaved: (project) =>
        set((state) => {
          const exists = state.savedProjects.find((p) => p.id === project.id);
          if (exists) {
            return {
              savedProjects: state.savedProjects.filter((p) => p.id !== project.id),
            };
          } else {
            return {
              savedProjects: [...state.savedProjects, project],
            };
          }
        }),
      isSaved: (projectId) => {
        return get().savedProjects.some((p) => p.id === projectId);
      },
    }),
    {
      name: "saved-projects",
    }
  )
);
