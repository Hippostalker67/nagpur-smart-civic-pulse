'use client';

import React, { useEffect, useState } from 'react';
import CivicMap, { MapComplaint } from '@/components/map/CivicMap';
import { MapPin, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

export default function CivicMapPage() {
  const [complaints, setComplaints] = useState<MapComplaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMapData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/map/complaints');
      const data = await res.json();
      if (data.success && data.complaints) {
        setComplaints(data.complaints);
      } else {
        setError(data.error || 'Failed to load map data');
      }
    } catch (err: any) {
      setError(err.message || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMapData();
  }, []);

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Interactive Civic Grievance Map
            </h1>
            <span className="bg-sky-100 text-sky-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              Nagpur & Wanadongri
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time geospatial visualization of reported urban issues with AI urgency pins.
          </p>
        </div>

        <button
          onClick={fetchMapData}
          className="self-start sm:self-auto px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Pins</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Map Component */}
      <CivicMap complaints={complaints} />
    </div>
  );
}
