'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  PlusCircle,
  Search,
  MapPin,
  Bot,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  Building2,
  Users,
  Compass
} from 'lucide-react';
import PriorityBadge from '@/components/complaints/PriorityBadge';
import StatusBadge from '@/components/complaints/StatusBadge';

export default function LandingPage() {
  const [stats, setStats] = useState({
    total: 8,
    resolved: 3,
    active: 5,
    critical: 2,
    resolutionRate: 38,
  });
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [quickTrackingId, setQuickTrackingId] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [statsRes, complaintsRes] = await Promise.all([
          fetch('/api/dashboard/stats'),
          fetch('/api/complaints?limit=4&sortBy=date'),
        ]);

        if (statsRes.ok) {
          const s = await statsRes.json();
          if (s.success && s.stats) setStats(s.stats);
        }

        if (complaintsRes.ok) {
          const c = await complaintsRes.json();
          if (c.success && c.complaints) setRecentComplaints(c.complaints);
        }
      } catch (err) {
        console.error('Landing page load error:', err);
      }
    }
    loadData();
  }, []);

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickTrackingId.trim()) {
      window.location.href = `/track/${quickTrackingId.trim()}`;
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-slate-900 via-slate-900 to-sky-950 text-white pt-12 pb-24 overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none opacity-20">
          <div className="absolute top-10 left-10 w-96 h-96 bg-sky-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-500 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {/* Tagline Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-300 text-xs font-semibold backdrop-blur">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>Next-Gen Municipal Urban Intelligence for Nagpur & Wanadongri</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Nagpur Smart <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                Civic-Pulse
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-xl text-slate-300 font-medium max-w-2xl mx-auto leading-relaxed">
              &ldquo;Report. Track. Improve Nagpur.&rdquo;
            </p>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Your Report. AI’s Insight. A Better Nagpur. Instant photographic grievance reporting powered by local LM Studio AI with transparent municipal lifecycle tracking.
            </p>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href="/report"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white font-bold text-sm shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 transition flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report Civic Grievance</span>
              </Link>
              <Link
                href="/map"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-sm transition flex items-center justify-center gap-2 backdrop-blur"
              >
                <MapPin className="w-4 h-4 text-sky-400" />
                <span>Explore Live Civic Map</span>
              </Link>
            </div>

            {/* Instant Tracking Quick Search Bar */}
            <div className="pt-6 max-w-md mx-auto">
              <form onSubmit={handleQuickTrack} className="flex bg-slate-800/90 rounded-xl p-1.5 border border-slate-700 shadow-xl">
                <div className="flex items-center pl-3 text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={quickTrackingId}
                  onChange={(e) => setQuickTrackingId(e.target.value)}
                  placeholder="Enter Tracking ID (e.g. NGP-2026-000101)"
                  className="flex-1 bg-transparent border-none px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                >
                  <span>Track</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Live Municipal Ticker Banner */}
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 mt-14">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-white/10 text-white shadow-xl">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-sky-400">{stats.total}</div>
              <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">Total Grievances Filed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">{stats.active}</div>
              <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">Active Ground Works</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">{stats.resolved}</div>
              <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">Successfully Rectified</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-purple-300">{stats.resolutionRate}%</div>
              <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">Overall Resolution Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works: 4-Step Citizen Flow */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
          <h2 className="text-xs font-bold text-sky-600 uppercase tracking-wider">Streamlined Redressal Flow</h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">How Civic-Pulse Works</h3>
          <p className="text-xs sm:text-sm text-slate-500">
            From mobile camera capture to AI classification and verified ground rectification
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-lg">
              1
            </div>
            <h4 className="font-bold text-slate-900 text-sm">Snap & Pinpoint</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Capture photo of pothole, sewage leak, or dark streetlight. GPS auto-detects your Nagpur or Wanadongri location.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg">
              2
            </div>
            <h4 className="font-bold text-slate-900 text-sm">Local AI Triage</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              LM Studio local LLM computes category, severity score (0-100), urgency, and routes directly to the responsible NMC division.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-lg">
              3
            </div>
            <h4 className="font-bold text-slate-900 text-sm">Track in Real-Time</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Receive a unique <code className="text-sky-700 bg-sky-50 px-1 py-0.5 rounded">NGP-2026-XXXXXX</code> tracking ID with a 5-step visual milestone progress bar.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
              4
            </div>
            <h4 className="font-bold text-slate-900 text-sm">Verified Resolution</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Municipal field engineers execute repairs, log status remarks in the database, and verify completion transparently.
            </p>
          </div>
        </div>
      </section>

      {/* 8 Civic Categories Grid */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl">
          <div className="max-w-2xl mb-8 space-y-2">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Multi-Departmental Scope</span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">Covered Civic Categories</h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Autonomous routing across all Nagpur Municipal Corporation (NMC) & Wanadongri departments
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { name: 'Road & Potholes', icon: '🛣️', desc: 'Asphalt craters, cave-ins, dividers' },
              { name: 'Garbage & Sanitation', icon: '🗑️', desc: 'Unattended dumps, bio-waste' },
              { name: 'Electricity & Streetlights', icon: '💡', desc: 'Dark spots, sparking poles' },
              { name: 'Water Supply', icon: '🚰', desc: 'OCW pipeline bursts, low pressure' },
              { name: 'Drainage & Sewage', icon: '🌊', desc: 'Choked nullahs, open manholes' },
              { name: 'Traffic & Public Safety', icon: '🚦', desc: 'Signal failures, blind turns' },
              { name: 'Public Infrastructure', icon: '🏛️', desc: 'Damaged bridges, park railings' },
              { name: 'Other Grievances', icon: '📋', desc: 'General municipal ombudsman' },
            ].map((cat, i) => (
              <div
                key={i}
                className="bg-white/5 hover:bg-white/10 p-4 rounded-xl border border-white/10 transition backdrop-blur space-y-1.5"
              >
                <div className="text-2xl">{cat.icon}</div>
                <div className="font-bold text-sm text-white">{cat.name}</div>
                <div className="text-[11px] text-slate-400">{cat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Recent Grievances Showcase */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-sky-600 uppercase tracking-wider">Live Public Feed</span>
            <h3 className="text-2xl font-extrabold text-slate-900">Recent Urban Grievances</h3>
          </div>
          <Link
            href="/map"
            className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1"
          >
            <span>View All on Interactive Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recentComplaints.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                    {c.trackingNumber}
                  </span>
                  <div className="flex items-center gap-2">
                    <PriorityBadge urgency={c.urgency} size="sm" />
                    <StatusBadge status={c.status} size="sm" />
                  </div>
                </div>

                <h4 className="font-bold text-slate-900 text-sm">{c.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                  {c.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{c.area} {c.landmark ? `• ${c.landmark}` : ''}</span>
                </div>
                <Link
                  href={`/track/${c.trackingNumber}`}
                  className="font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1"
                >
                  <span>Track</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="bg-gradient-to-r from-sky-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold">Have a civic issue in your neighborhood?</h3>
            <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
              Take a quick photo and let our AI handle classification, priority calculation, and municipal routing within seconds.
            </p>
          </div>
          <Link
            href="/report"
            className="px-8 py-4 bg-white hover:bg-slate-50 text-sky-900 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl transition shrink-0 flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4 text-sky-600" />
            <span>File Grievance Now</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
