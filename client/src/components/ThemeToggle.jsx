import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      className={`flex h-8 w-8 items-center justify-center rounded-full border border-[#EEDCE3] bg-white text-[#6F5A6A] transition hover:bg-[#FCEAF1] hover:text-[#B81D64] dark:border-[#3E2B3D] dark:bg-[#231724] dark:text-[#F4D0DF] dark:hover:bg-[#352035] ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
