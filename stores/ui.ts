import { create } from "zustand";

export type MobilePanel = "search" | "menu";

type UiState = {
  panel: MobilePanel | null;
  /** Pathname the panel was opened on. A panel counts as open only there, so it closes on navigation. */
  openedOn: string | null;
  openPanel: (panel: MobilePanel, pathname: string) => void;
  closePanel: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  panel: null,
  openedOn: null,
  openPanel: (panel, pathname) => set({ panel, openedOn: pathname }),
  closePanel: () => set({ panel: null, openedOn: null }),
}));
