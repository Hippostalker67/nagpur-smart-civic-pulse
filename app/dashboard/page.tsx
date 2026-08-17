'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import PriorityBadge from '@/components/complaints/PriorityBadge';
import StatusBadge from '@/components/complaints/StatusBadge';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Search,
  Filter,
  ArrowRight,
  MapPin,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    resolved: 0,
    highPriority: 0,
  });
  const [complaints, setComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // If user is logged in, pass user filter, or show public citizen grievances
      const url = `/api/complaints?limit=50&sortBy=date`;
      const [statsRes, complaintsRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch(url),
      ]);

      if (statsRes.ok) {
        const s = await statsRes.json();
        if (s.success && s.stats) setStats(s.stats);
      }

      if (complaintsRes.ok) {
        const c = await complaintsRes.json();
        if (c.success && c.complaints) setComplaints(c.complaints);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Client filtering
  const filtered = complaints.filter((c) => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
    if (searchTerm) {
      const match =
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.area.toLowerCase().includes(searchTerm.toLowerCase());
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Citizen Grievance Dashboard
            </h1>
            <span className="bg-sky-100 text-sky-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              Nagpur Civic Pulse
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track and monitor urban reports filed across Nagpur and Wanadongri municipal sectors.
          </p>
        </div>

        <Link
          href="/report"
          className="px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-sky-600/25 transition flex items-center justify-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report New Grievance</span>
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Grievances</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{stats.total}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Filed across sectors</div>
          </div>
          <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">Active Ground Works</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">{stats.active}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Assigned / In-progress</div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">Resolved Cases</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">{stats.resolved}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Rectified & verified</div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">High / Critical Urgency</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-red-600 mt-1">{stats.highPriority}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">AI emergency escalated</div>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="flex-1 min-w-[220px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, title, or area..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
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

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="AI_ANALYZED">AI Analyzed</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <button
            onClick={fetchDashboardData}
            className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Complaints List Grid */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading complaints...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
            <p className="text-slate-500 text-xs">No grievances match the selected criteria.</p>
            <Link
              href="/report"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-800"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report a new grievance</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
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

                  <h3 className="font-bold text-sm sm:text-base text-slate-900 line-clamp-1">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                {/* AI diagnosis pill */}
                {c.aiAnalysis && (
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>AI Diagnosis:</span>
                      <span className="font-mono text-sky-700">{c.aiAnalysis.departmentSuggested}</span>
                    </div>
                    <p className="italic text-slate-500 line-clamp-1">&ldquo;{c.aiAnalysis.reason}&rdquo;</p>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{c.area} {c.landmark ? `• ${c.landmark}` : ''}</span>
                  </div>

                  <Link
                    href={`/track/${c.trackingNumber}`}
                    className="font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1 text-xs"
                  >
                    <span>Track Status</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
