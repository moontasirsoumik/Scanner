import { Outlet } from 'react-router';

/**
 * Root app shell.
 * On desktop: centered 420px container with phone-frame effect.
 * On mobile: full-bleed.
 */
export function AppShell() {
  return (
    <div className="min-h-dvh bg-surface-sunken flex items-stretch justify-center">
      <div
        className="
          w-full max-w-[420px] bg-surface-root
          flex flex-col min-h-dvh
          md:shadow-[inset_1px_0_0_var(--color-border-subtle),inset_-1px_0_0_var(--color-border-subtle)]
        "
      >
        <Outlet />
      </div>
    </div>
  );
}
