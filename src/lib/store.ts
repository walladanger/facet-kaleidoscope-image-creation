import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_SETTINGS,
  INPUTS,
  sanitizeSettings,
  shuffleSettings,
  type InputId,
  type Settings,
} from "@/lib/inputs";

type Persisted = { settings?: Partial<Settings>; input?: InputId };

type FacetState = {
  settings: Settings;
  input: InputId;
  frozen: boolean;
  studio: boolean;
  readings: boolean;
  notice: string;
  setInput: (id: InputId) => void;
  patch: (partial: Partial<Settings>) => void;
  toggleFrozen: () => void;
  setStudio: (open: boolean) => void;
  setReadings: (open: boolean) => void;
  shuffle: () => void;
  resetLook: () => void;
  setNotice: (notice: string) => void;
};

function isInput(value: unknown): value is InputId {
  return INPUTS.some((item) => item.id === value);
}

export const useFacet = create<FacetState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      input: "pointer",
      frozen: false,
      studio: false,
      readings: false,
      notice: "",
      setInput: (input) => set({ input }),
      patch: (partial) => set({ settings: sanitizeSettings({ ...get().settings, ...partial }) }),
      toggleFrozen: () => set({ frozen: !get().frozen }),
      setStudio: (studio) => set({ studio }),
      setReadings: (readings) => set({ readings }),
      shuffle: () => set({ settings: shuffleSettings() }),
      resetLook: () => set({ settings: DEFAULT_SETTINGS }),
      setNotice: (notice) => set({ notice }),
    }),
    {
      name: "facet-settings-v1",
      skipHydration: true,
      partialize: (state) => ({ settings: state.settings, input: state.input }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Persisted;
        return {
          ...current,
          input: isInput(saved.input) ? saved.input : current.input,
          settings: sanitizeSettings(saved.settings),
        };
      },
    },
  ),
);
