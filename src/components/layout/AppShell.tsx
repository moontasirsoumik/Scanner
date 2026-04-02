import { Outlet } from 'react-router';

/**
 * Root app shell — full viewport, full-bleed on all devices.
 * No max-width constraint — each page controls its own layout.
 */
export function AppShell() {
  return (
    <div className="h-dvh bg-surface-root flex flex-col overflow-hidden">
      <Outlet />
    </div>
  );
}
