'use client';

import React, { useEffect, useRef, useState } from 'react';
import { NAGPUR_LOCATIONS, NAGPUR_CENTER, NagpurZone } from '@/lib/utils/geo';
import { MapPin, Navigation, CheckCircle2, Crosshair } from 'lucide-react';

interface LocationPickerMapProps {
  latitude: number | null;
  longitude: number | null;
  area: string;
  landmark: string;
  onChange: (data: {
    latitude: number;
    longitude: number;
    area: string;
    landmark: string;
    wardNumber?: string;
  }) => void;
}

export default function LocationPickerMap({
  latitude,
  longitude,
  area,
  landmark,
  onChange,
}: LocationPickerMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [activeZoneId, setActiveZoneId] = useState<string>('');

  const currentLat = latitude || NAGPUR_CENTER.latitude;
  const currentLng = longitude || NAGPUR_CENTER.longitude;

  useEffect(() => {
    let isMounted = true;

    async function initPicker() {
      if (typeof window === 'undefined' || !mapContainerRef.current) return;

      const L = (await import('leaflet')).default;

      if (!isMounted) return;

      if (!mapInstanceRef.current && mapContainerRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [currentLat, currentLng],
          zoom: 13,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors | Nagpur Smart City',
          maxZoom: 19,
        }).addTo(map);

        const customPin = L.divIcon({
          className: 'picker-pin',
          html: `
            <div style="
              background-color: #0284c7;
              width: 34px;
              height: 34px;
              border-radius: 50%;
              border: 3px solid #ffffff;
              box-shadow: 0 4px 12px rgba(0,0,0,0.35);
              display: flex;
              align-items: center;
              justify-content: center;
              color: #ffffff;
            ">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
          `,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
        });

        const marker = L.marker([currentLat, currentLng], {
          icon: customPin,
          draggable: true,
        }).addTo(map);

        marker.on('dragend', (e: any) => {
          const pos = e.target.getLatLng();
          onChange({
            latitude: Number(pos.lat.toFixed(6)),
            longitude: Number(pos.lng.toFixed(6)),
            area: area || 'Nagpur Urban Ward',
            landmark: landmark || 'Selected on Map',
          });
        });

        map.on('click', (e: any) => {
          marker.setLatLng(e.latlng);
          onChange({
            latitude: Number(e.latlng.lat.toFixed(6)),
            longitude: Number(e.latlng.lng.toFixed(6)),
            area: area || 'Nagpur Urban Ward',
            landmark: landmark || 'Pinned on Map',
          });
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
      }
    }

    initPicker();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Sync marker position when parent props change
  useEffect(() => {
    if (markerRef.current && latitude && longitude) {
      markerRef.current.setLatLng([latitude, longitude]);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.panTo([latitude, longitude]);
      }
    }
  }, [latitude, longitude]);

  // Handle GPS Auto-Detect
  const handleGPSDetect = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));

        onChange({
          latitude: lat,
          longitude: lng,
          area: area || 'Detected GPS Location',
          landmark: landmark || 'Current Citizen Device Position',
        });
      },
      (err) => {
        setGpsLoading(false);
        console.warn('GPS error, defaulting to Nagpur Center:', err.message);
        // Fallback to central Nagpur
        onChange({
          latitude: 21.1458,
          longitude: 79.0882,
          area: 'Sitabuldi / Central Nagpur',
          landmark: 'Variety Square, Sitabuldi',
        });
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Handle selecting preset Nagpur landmarks
  const handleSelectPreset = (zone: NagpurZone) => {
    setActiveZoneId(zone.id);
    onChange({
      latitude: zone.latitude,
      longitude: zone.longitude,
      area: zone.area,
      landmark: zone.landmark,
      wardNumber: zone.wardNumber,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-sky-600" />
          <span>Pinpoint Grievance Location</span>
        </label>

        <button
          type="button"
          onClick={handleGPSDetect}
          disabled={gpsLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-xs font-semibold shadow-sm transition disabled:opacity-50"
        >
          <Navigation className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
          <span>{gpsLoading ? 'Acquiring GPS...' : 'Auto-Capture GPS Location'}</span>
        </button>
      </div>

      {/* Preset Hotspots in Nagpur & Wanadongri */}
      <div>
        <div className="text-[11px] text-slate-500 font-medium mb-1.5 flex items-center gap-1">
          <Crosshair className="w-3 h-3 text-slate-400" />
          <span>Quick Select Common Nagpur & Wanadongri Zones:</span>
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
          {NAGPUR_LOCATIONS.map((loc) => {
            const isSelected = activeZoneId === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectPreset(loc)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                  isSelected
                    ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {loc.area}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Map Picker Container */}
      <div className="relative rounded-xl overflow-hidden border border-slate-200 shadow-sm h-52 bg-slate-100">
        <div ref={mapContainerRef} className="w-full h-full" />
        <div className="absolute bottom-2 left-2 z-20 bg-white/90 backdrop-blur px-2.5 py-1 rounded-md text-[10px] font-mono text-slate-700 border border-slate-300 shadow">
          Lat: {latitude ? latitude.toFixed(4) : '21.1458'} | Lng: {longitude ? longitude.toFixed(4) : '79.0882'}
        </div>
      </div>
      <p className="text-[11px] text-slate-500 italic">
        💡 Tip: Click anywhere on the map or drag the pin to pinpoint the exact road, gutter, or street light pole.
      </p>
    </div>
  );
}
