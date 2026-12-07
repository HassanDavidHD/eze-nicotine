import { create } from "zustand";
import type { BarsCount } from "@/types/database";

/**
 * Shared UI selection so the tin lid, the quick-select card and the flavor
 * shelf all show the same strength. Not persisted.
 */
interface SelectionState {
  selectedBars: BarsCount;
  setSelectedBars: (bars: BarsCount) => void;
}

export const useSelectionStore = create<SelectionState>()((set) => ({
  selectedBars: 3,
  setSelectedBars: (selectedBars) => set({ selectedBars }),
}));
