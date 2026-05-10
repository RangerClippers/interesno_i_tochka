'use client';

import { syncAttributionFromUrl } from '@/shared/lib/attribution';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Вызывает first-touch сохранение UTM+ref при загрузке и при смене query (SPA-навигация).
 */
export function AttributionCapture() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    syncAttributionFromUrl();
  }, [pathname, searchParams]);

  return null;
}
