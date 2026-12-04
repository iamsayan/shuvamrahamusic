'use client';

import { THEME_STORAGE_KEY, type Theme } from '@/lib/theme';
import { cn } from '@/lib/utils';

import { LuMoon, LuSun } from 'react-icons/lu';

export default function ThemeToggle({ className }: { className?: string }) {
  const toggleTheme = () => {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === 'light' ? 'dark' : 'light';

    // Skip colour transitions for one frame so the switch is instant everywhere
    root.classList.add('theme-switching');
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the switch still applies
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove('theme-switching'))
    );
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle light and dark theme"
      title="Toggle theme"
      className={cn(
        'relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white',
        className
      )}
    >
      {/* Icons swap purely via CSS so server and client markup always match */}
      <LuSun className="light:hidden size-4" />
      <LuMoon className="light:block hidden size-4" />
    </button>
  );
}
