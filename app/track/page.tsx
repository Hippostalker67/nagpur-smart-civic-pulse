'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PriorityBadge from '@/components/complaints/PriorityBadge';
import StatusBadge from '@/components/complaints/StatusBadge';
import { Search, ArrowRight, MapPin, Calendar, CheckCircle2, Flame, ShieldAlert } from 'lucide-react';

export default function TrackSearchPage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [recentList, setRecentList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchRecent() {
      try {
        const res = await fetch('/api/complaints?limit=8&sortBy=date');
        const data = await res.json();
        if (data.success && data.complaints) {
          setRecentList(data.complaints);
        }
      } catch (err) {
        console.error('Track page fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecent();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      router.push(`/track/${searchInput.trim()}`);
    }
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-10">
      {/* Header & Search Hero */}
      <div className="bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white text-center space-y-6 shadow-xl border border-slate-800">
        <div className="max-w-xl mx-auto space-y-2">
          <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
            Transparent Redressal Tracking
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Track Grievance Status
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Enter your unique complaint reference code to inspect the live municipal timeline, AI severity diagnosis, and officer remarks.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="max-w-lg mx-auto flex bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl">
          <div className="flex items-center pl-3 text-sky-300">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            required
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="e.g. NGP-2026-000101"
            className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none font-mono"
          />
          <button
            type="submit"
            className="px-6 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl transition flex items-center gap-1.5 shadow-md shadow-sky-500/30"
          >
            <span>Track</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <span>Demo Codes:</span>
          {['NGP-2026-000101', 'NGP-2026-000102', 'NGP-2026-000103'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => router.push(`/track/${code}`)}
              className="font-mono text-sky-300 hover:text-white underline"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Complaints Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Recently Reported Urban Grievances
            </h2>
            <p className="text-xs text-slate-500">Live feed across Nagpur & Wanadongri municipal sectors</p>
          </div>
          <Link
            href="/map"
            className="text-xs font-bold text-sky-600 hover:text-sky-800"
          >
            View on Map →
          </Link>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading complaints...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentList.map((c) => (
              <Link
                key={c.id}
                href={`/track/${c.trackingNumber}`}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                      {c.trackingNumber}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge urgency={c.urgency} size="sm" />
                      <StatusBadge status={c.status} size="sm" />
                    </div>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-sky-600 transition line-clamp-1">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{c.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{c.area}</span>
                  </span>
                  <span className="font-semibold text-sky-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    <span>Inspect</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
