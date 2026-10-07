import { useCallback, useEffect, useState } from 'react';

import { getCurrentUserLocation } from '@/services/location';
import type { Coords } from '@/types';

type LocationStatus = 'loading' | 'granted' | 'denied' | 'error';

export function useUserLocation() {
  const [location, setLocation] = useState<Coords | null>(null);
  const [status, setStatus] = useState<LocationStatus>('loading');

  const request = useCallback(async () => {
    try {
      setStatus('loading');
      const loc = await getCurrentUserLocation();
      setLocation(loc);
      setStatus(loc ? 'granted' : 'denied');
    } catch {
      setLocation(null);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    request();
  }, [request]);

  return { location, status, requestAgain: request };
}
