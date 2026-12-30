import { useState, useCallback } from 'react';

interface GeoState {
  loading: boolean;
  error: string | null;
  coords: { lat: number; lon: number } | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({
    loading: false,
    error: null,
    coords: null,
  });

  const detect = useCallback((onSuccess?: (lat: number, lon: number) => void) => {
    if (!('geolocation' in navigator)) {
      setState({ loading: false, error: 'Geolocation is not supported by this browser.', coords: null });
      return;
    }

    setState({ loading: true, error: null, coords: null });

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setState({ loading: false, error: null, coords: { lat, lon } });
        onSuccess?.(lat, lon);
      },
      (err) => {
        let message = 'Unable to detect location.';
        if (err.code === err.PERMISSION_DENIED) {
          message = 'Location permission was denied. Enter coordinates manually below.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          message = 'Location information is unavailable. Enter coordinates manually below.';
        } else if (err.code === err.TIMEOUT) {
          message = 'Location request timed out. Enter coordinates manually below.';
        }
        setState({ loading: false, error: message, coords: null });
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 }
    );
  }, []);

  return { ...state, detect };
}