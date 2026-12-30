import React, { useRef } from 'react';

interface LocationMapProps {
  lat: number;
  lon: number;
  label?: string;
  height?: number;
}

/**
 * Lightweight OpenStreetMap embed (no external JS SDK required).
 * Uses the OSM static embed iframe with a marker, keeping the app bundle small.
 * Attribution to OpenStreetMap contributors is mandatory and included.
 */
export const LocationMap: React.FC<LocationMapProps> = ({ lat, lon, label, height = 260 }) => {
  const ref = useRef<HTMLIFrameElement>(null);
  const delta = 0.02; // ~2km view

  const bbox = [lon - delta, lat - delta, lon + delta, lat + delta].join('%2C');
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;

  return (
    <div className="rounded-xl overflow-hidden border border-surface-200 relative" style={{ height }}>
      <iframe
        ref={ref}
        title={label || 'Map of selected location'}
        src={src}
        className="w-full h-full border-0"
        loading="lazy"
      />
      <div className="absolute bottom-0 left-0 right-0 bg-white/85 backdrop-blur px-3 py-1 text-[10px] text-surface-500">
        ©{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
          OpenStreetMap
        </a>{' '}
        contributors · {lat.toFixed(4)}, {lon.toFixed(4)}
      </div>
    </div>
  );
};