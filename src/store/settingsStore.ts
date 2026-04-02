import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  autoCapture: boolean;
  defaultFilter: 'original' | 'document' | 'bw' | 'photo' | 'enhance';
  jpgQuality: 'high' | 'medium' | 'low';

  setAutoCapture: (value: boolean) => void;
  setDefaultFilter: (value: SettingsState['defaultFilter']) => void;
  setJpgQuality: (value: SettingsState['jpgQuality']) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      autoCapture: true,
      defaultFilter: 'document',
      jpgQuality: 'high',

      setAutoCapture: (autoCapture) => set({ autoCapture }),
      setDefaultFilter: (defaultFilter) => set({ defaultFilter }),
      setJpgQuality: (jpgQuality) => set({ jpgQuality }),
    }),
    {
      name: 'scanfast-settings',
    },
  ),
);
