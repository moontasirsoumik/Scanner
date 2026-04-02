import { create } from 'zustand';
import type { OcrStatus } from '../types/scan';

interface UiState {
  isCapturing: boolean;
  showFlash: boolean;
  ocrStatus: OcrStatus;
  toastMessage: string | null;

  setCapturing: (value: boolean) => void;
  triggerFlash: () => void;
  setOcrStatus: (status: OcrStatus) => void;
  showToast: (message: string) => void;
  dismissToast: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isCapturing: false,
  showFlash: false,
  ocrStatus: { state: 'idle' },
  toastMessage: null,

  setCapturing: (isCapturing) => set({ isCapturing }),

  triggerFlash: () => {
    set({ showFlash: true });
    setTimeout(() => set({ showFlash: false }), 300);
  },

  setOcrStatus: (ocrStatus) => set({ ocrStatus }),

  showToast: (message) => {
    set({ toastMessage: message });
    setTimeout(() => set({ toastMessage: null }), 4000);
  },

  dismissToast: () => set({ toastMessage: null }),
}));
