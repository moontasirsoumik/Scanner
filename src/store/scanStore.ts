import { create } from 'zustand';
import type { ScanPage, FilterType, Quadrilateral } from '../types/scan';

interface ScanState {
  pages: ScanPage[];
  currentPageIndex: number;

  addPage: (originalUrl: string) => string;
  removePage: (id: string) => void;
  reorderPages: (fromIndex: number, toIndex: number) => void;
  setCurrentPage: (index: number) => void;
  updatePageCorners: (id: string, corners: Quadrilateral | null) => void;
  updatePageCropped: (id: string, croppedUrl: string) => void;
  updatePageFiltered: (id: string, filteredUrl: string | null) => void;
  updatePageFilter: (id: string, filter: FilterType) => void;
  updatePageOcr: (id: string, text: string | null) => void;
  updatePageRotation: (id: string, rotation: 0 | 90 | 180 | 270) => void;
  clearSession: () => void;
}

let idCounter = 0;

/** Generate a unique page ID (no crypto needed — local session only) */
function generateId(): string {
  return `page-${Date.now()}-${++idCounter}`;
}

export const useScanStore = create<ScanState>((set) => ({
  pages: [],
  currentPageIndex: 0,

  addPage: (originalUrl) => {
    const id = generateId();
    const page: ScanPage = {
      id,
      originalUrl,
      croppedUrl: null,
      filteredUrl: null,
      corners: null,
      filter: 'document',
      ocrText: null,
      rotation: 0,
    };
    set((state) => ({
      pages: [...state.pages, page],
      currentPageIndex: state.pages.length,
    }));
    return id;
  },

  removePage: (id) =>
    set((state) => {
      const idx = state.pages.findIndex((p) => p.id === id);
      if (idx === -1) return state;
      // Revoke blob URLs to prevent memory leaks
      const page = state.pages[idx]!;
      URL.revokeObjectURL(page.originalUrl);
      if (page.croppedUrl) URL.revokeObjectURL(page.croppedUrl);
      if (page.filteredUrl) URL.revokeObjectURL(page.filteredUrl);
      const pages = state.pages.filter((p) => p.id !== id);
      return {
        pages,
        currentPageIndex: Math.min(state.currentPageIndex, Math.max(0, pages.length - 1)),
      };
    }),

  reorderPages: (fromIndex, toIndex) =>
    set((state) => {
      const pages = [...state.pages];
      const [moved] = pages.splice(fromIndex, 1);
      if (!moved) return state;
      pages.splice(toIndex, 0, moved);
      return { pages };
    }),

  setCurrentPage: (index) => set({ currentPageIndex: index }),

  updatePageCorners: (id, corners) =>
    set((state) => ({
      pages: state.pages.map((p) => (p.id === id ? { ...p, corners } : p)),
    })),

  updatePageCropped: (id, croppedUrl) =>
    set((state) => ({
      pages: state.pages.map((p) => {
        if (p.id !== id) return p;
        if (p.croppedUrl) URL.revokeObjectURL(p.croppedUrl);
        return { ...p, croppedUrl };
      }),
    })),

  updatePageFiltered: (id, filteredUrl) =>
    set((state) => ({
      pages: state.pages.map((p) => {
        if (p.id !== id) return p;
        if (p.filteredUrl) URL.revokeObjectURL(p.filteredUrl);
        return { ...p, filteredUrl };
      }),
    })),

  updatePageFilter: (id, filter) =>
    set((state) => ({
      pages: state.pages.map((p) => (p.id === id ? { ...p, filter } : p)),
    })),

  updatePageOcr: (id, text) =>
    set((state) => ({
      pages: state.pages.map((p) => (p.id === id ? { ...p, ocrText: text } : p)),
    })),

  updatePageRotation: (id, rotation) =>
    set((state) => ({
      pages: state.pages.map((p) => (p.id === id ? { ...p, rotation } : p)),
    })),

  clearSession: () =>
    set((state) => {
      // Revoke all blob URLs
      for (const page of state.pages) {
        URL.revokeObjectURL(page.originalUrl);
        if (page.croppedUrl) URL.revokeObjectURL(page.croppedUrl);
        if (page.filteredUrl) URL.revokeObjectURL(page.filteredUrl);
      }
      return { pages: [], currentPageIndex: 0 };
    }),
}));
