'use client';

import { useTheme } from '@/components/ThemeProvider';

interface Props {
  className?: string;
}

export default function ThemeToggle({ className = '' }: Props) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`relative w-10 h-6 rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
        isDark ? 'bg-orange-500' : 'bg-gray-200'
      } ${className}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full shadow-sm flex items-center justify-center text-xs transition-all duration-300 ${
          isDark
            ? 'translate-x-4 bg-slate-900 text-yellow-300'
            : 'translate-x-0 bg-white text-orange-500'
        }`}
      >
        {isDark ? '🌙' : '☀️'}
      </span>
    </button>
  );
}
