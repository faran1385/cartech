import { create } from "zustand";

export type MobilePanel = "search" | "menu";

type UiState = {
  /** The open mobile header panel. Only one can be open at a time. */
  panel: MobilePanel | null;
  openPanel: (panel: MobilePanel) => void;
  closePanel: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  panel: null,
  openPanel: (panel) => set({ panel }),
  closePanel: () => set({ panel: null }),
}));
