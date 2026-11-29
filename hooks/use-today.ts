'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';

/** Returns today's date as yyyy-MM-dd, computed after mount to avoid hydration mismatches. */
export function useToday(): string {
  const [today, setToday] = useState('');
  useEffect(() => {
    setToday(format(new Date(), 'yyyy-MM-dd'));
  }, []);
  return today;
}
