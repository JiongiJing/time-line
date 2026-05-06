'use client';

import { useEffect, useRef } from 'react';

interface LocationMapProps {
  latitude: number;
  longitude: number;
  locationName?: string | null;
}

export default function LocationMap({ latitude, longitude, locationName }: LocationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return;

    const loadMap = async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');

      if (!mapRef.current) return;

      // Prevent duplicate initialization
      if ((mapRef.current as unknown as { _leaflet_id?: number })._leaflet_id) {
        return;
      }

      const map = L.map(mapRef.current).setView([latitude, longitude], 14);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Fix default marker icon issue with bundlers
      const icon = L.divIcon({
        html: '<div style="background:#3b82f6;color:white;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);">📍</div>',
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      const marker = L.marker([latitude, longitude], { icon }).addTo(map);
      if (locationName) {
        marker.bindPopup(locationName);
      }

      // Invalidate size after render
      setTimeout(() => map.invalidateSize(), 100);
    };

    loadMap();
  }, [latitude, longitude, locationName]);

  return (
    <div className="w-full h-48 rounded-lg overflow-hidden bg-gray-100">
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
}
