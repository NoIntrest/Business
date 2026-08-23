import { create } from 'zustand';
import { Mode, Settings, getCurrentMode } from '@/lib/mode';

interface AppState {
  settings: Settings | null;
  mode: Mode;
  setSettings: (settings: Settings) => void;
  updateMode: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  settings: null,
  mode: 'closed',
  setSettings: (settings) => {
    set({ settings, mode: getCurrentMode(settings) });
  },
  updateMode: () => {
    const settings = get().settings;
    if (settings) {
      set({ mode: getCurrentMode(settings) });
    }
  },
}));
