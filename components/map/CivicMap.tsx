'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import PriorityBadge from '@/components/complaints/PriorityBadge';
import StatusBadge from '@/components/complaints/StatusBadge';
import { NAGPUR_CENTER } from '@/lib/utils/geo';
import { MapPin, Filter, Layers, List, Map as MapIcon, ExternalLink, ShieldAlert } from 'lucide-react';

export interface MapComplaint {
  id: string;
  trackingNumber: string;
  title: string;
  description: string;
  category: string;
  urgency: string;
  severityScore: number;
  priorityScore: number;
  status: string;
  latitude: number;
  longitude: number;
  area: string;
  landmark?: string | null;
  department: string;
  imageUrl?: string | null;
  createdAt: string;
  aiReason?: string | null;
}

interface CivicMapProps {
  complaints: MapComplaint[];
  selectedCategory?: string;
  selectedUrgency?: string;
  selectedStatus?: string;
  onFilterChange?: (filters: { category: string; urgency: string; status: string }) => void;
}

export default function CivicMap({
  complaints,
  selectedCategory = 'ALL',
  selectedUrgency = 'ALL',
  selectedStatus = 'ALL',
  onFilterChange,
}: CivicMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [categoryFilter, setCategoryFilter] = useState(selectedCategory);
  const [urgencyFilter, setUrgencyFilter] = useState(selectedUrgency);
  const [statusFilter, setStatusFilter] = useState(selectedStatus);
  const [isLeafletReady, setIsLeafletReady] = useState(false);

  // Filter complaints client-side as well
  const filteredComplaints = complaints.filter((c) => {
    if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
    if (urgencyFilter !== 'ALL' && c.urgency !== urgencyFilter) return false;
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    return true;
  });

  const getMarkerColor = (urgency: string) => {
    switch (urgency.toUpperCase()) {
      case 'CRITICAL':
        return '#dc2626'; // red-600
      case 'HIGH':
        return '#ea580c'; // orange-600
      case 'MEDIUM':
        return '#0284c7'; // sky-600
      case 'LOW':
      default:
        return '#059669'; // emerald-600
    }
  };

  useEffect(() => {
    // Dynamic load leaflet on browser
    let isMounted = true;

    async function initMap() {
      if (typeof window === 'undefined' || !mapContainerRef.current) return;

      const L = (await import('leaflet')).default;

      if (!isMounted) return;

      // Fix default leaflet icons
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!mapInstanceRef.current && mapContainerRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [NAGPUR_CENTER.latitude, NAGPUR_CENTER.longitude],
          zoom: 12,
          scrollWheelZoom: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Nagpur Smart City',
          maxZoom: 19,
        }).addTo(map);

        mapInstanceRef.current = map;
        setIsLeafletReady(true);
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers when filtered complaints or leaflet ready changes
  useEffect(() => {
    if (!mapInstanceRef.current || typeof window === 'undefined') return;

    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default;
      const map = mapInstanceRef.current;

      // Clear previous markers
      markersRef.current.forEach((m) => map.removeLayer(m));
      markersRef.current = [];

      filteredComplaints.forEach((c) => {
        if (!c.latitude || !c.longitude) return;

        const color = getMarkerColor(c.urgency);

        // Custom HTML pin
        const customIcon = L.divIcon({
          className: 'custom-civic-pin',
          html: `
            <div style="
              background-color: ${color};
              width: 32px;
              height: 32px;
              border-radius: 50%;
              border: 3px solid #ffffff;
              box-shadow: 0 4px 10px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              color: #ffffff;
              font-weight: 800;
              font-size: 11px;
            ">
              ${c.urgency === 'CRITICAL' ? '!' : '●'}
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32],
        });

        const popupContent = `
          <div style="font-family: system-ui, sans-serif; padding: 12px; width: 260px;">
            ${
              c.imageUrl
                ? `<img src="${c.imageUrl}" alt="${c.title}" style="width: 100%; height: 110px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" />`
                : ''
            }
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <span style="font-family: monospace; font-size: 11px; font-weight: 700; color: #0284c7;">${c.trackingNumber}</span>
              <span style="font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: ${color}20; color: ${color}; border: 1px solid ${color}40;">${c.urgency}</span>
            </div>
            <h4 style="font-size: 13px; font-weight: 700; color: #0f172a; margin: 4px 0 6px 0; line-height: 1.3;">${c.title}</h4>
            <div style="font-size: 11px; color: #475569; margin-bottom: 4px;"><strong>Zone:</strong> ${c.area} ${c.landmark ? `(${c.landmark})` : ''}</div>
            <div style="font-size: 11px; color: #475569; margin-bottom: 8px;"><strong>Status:</strong> ${c.status}</div>
            <a href="/track/${c.trackingNumber}" style="display: block; text-align: center; background: #0284c7; color: #ffffff; text-decoration: none; padding: 6px 10px; border-radius: 6px; font-size: 11px; font-weight: 700;">View & Track Report →</a>
          </div>
        `;

        const marker = L.marker([c.latitude, c.longitude], { icon: customIcon })
          .addTo(map)
          .bindPopup(popupContent);

        markersRef.current.push(marker);
      });

      // Adjust map bounds if markers exist
      if (markersRef.current.length > 0) {
        const group = L.featureGroup(markersRef.current);
        map.fitBounds(group.getBounds().pad(0.15));
      }
    });
  }, [filteredComplaints, isLeafletReady]);

  const handleFilterUpdate = (cat: string, urg: string, st: string) => {
    setCategoryFilter(cat);
    setUrgencyFilter(urg);
    setStatusFilter(st);
    if (onFilterChange) {
      onFilterChange({ category: cat, urgency: urg, status: st });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[750px]">
      {/* Top Filter & Toolbar */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => handleFilterUpdate(e.target.value, urgencyFilter, statusFilter)}
            className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">All Categories</option>
            <option value="Road & Potholes">Road & Potholes</option>
            <option value="Garbage & Sanitation">Garbage & Sanitation</option>
            <option value="Electricity & Streetlights">Electricity & Streetlights</option>
            <option value="Water Supply">Water Supply</option>
            <option value="Drainage & Sewage">Drainage & Sewage</option>
            <option value="Traffic & Public Safety">Traffic & Public Safety</option>
            <option value="Public Infrastructure">Public Infrastructure</option>
          </select>

          {/* Urgency Filter */}
          <select
            value={urgencyFilter}
            onChange={(e) => handleFilterUpdate(categoryFilter, e.target.value, statusFilter)}
            className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">All Urgencies</option>
            <option value="CRITICAL">🔴 Critical Only</option>
            <option value="HIGH">🟠 High Urgency</option>
            <option value="MEDIUM">🔵 Medium Urgency</option>
            <option value="LOW">🟢 Low Urgency</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => handleFilterUpdate(categoryFilter, urgencyFilter, e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="AI_ANALYZED">AI Analyzed</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        {/* View Toggle & Counters */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 font-semibold">
            Showing <strong className="text-slate-900">{filteredComplaints.length}</strong> active pins
          </span>

          <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg">
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                viewMode === 'map' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                viewMode === 'list' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List Fallback</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Map or Fallback List */}
      <div className="relative flex-1 w-full h-full">
        {viewMode === 'map' ? (
          <div ref={mapContainerRef} className="w-full h-full min-h-[500px] z-10" />
        ) : (
          /* List View Fallback */
          <div className="p-4 overflow-y-auto h-full space-y-3 bg-slate-50">
            {filteredComplaints.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                No civic grievances matching selected filters.
              </div>
            ) : (
              filteredComplaints.map((c) => (
                <div
                  key={c.id}
                  className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-xs text-sky-700">{c.trackingNumber}</span>
                      <PriorityBadge urgency={c.urgency} size="sm" />
                      <StatusBadge status={c.status} size="sm" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">{c.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-1">{c.description}</p>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.area} {c.landmark ? `• ${c.landmark}` : ''}</span>
                    </div>
                  </div>

                  <Link
                    href={`/track/${c.trackingNumber}`}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1 shrink-0"
                  >
                    <span>Track Issue</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))
            )}
          </div>
        )}

        {/* Floating Urgency Legend on Map */}
        {viewMode === 'map' && (
          <div className="absolute bottom-4 left-4 z-20 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-slate-200 shadow-lg text-[11px] space-y-1.5 pointer-events-auto">
            <div className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Urgency Pins</div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-600"></span>
              <span className="text-slate-700 font-medium">Critical (Life Hazard)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-500"></span>
              <span className="text-slate-700 font-medium">High Urgency</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-sky-600"></span>
              <span className="text-slate-700 font-medium">Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
              <span className="text-slate-700 font-medium">Low / Routine</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
