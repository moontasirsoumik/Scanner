import { useSyncExternalStore } from 'react';

function subscribe(callback: () => void): () => void {
  const mql = window.matchMedia('(min-width: 768px)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getSnapshot(): boolean {
  return window.matchMedia('(min-width: 768px)').matches;
}

function getServerSnapshot(): boolean {
  return false;
}

/** Hook to detect if the viewport is at least 768px wide (desktop breakpoint) */
export function useMediaQuery(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
