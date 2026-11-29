'use client';

import { useEffect } from 'react';
import { useSettings } from '@/lib/store';

export function ThemeApplier() {
  const { theme } = useSettings();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return null;
}
