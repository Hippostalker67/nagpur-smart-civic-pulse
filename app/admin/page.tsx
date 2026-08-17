'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import AdminKPIStats, { AdminStatsData } from '@/components/admin/AdminKPIStats';
import AdminAnalyticsCharts from '@/components/admin/AdminAnalyticsCharts';
import ComplaintActionModal from '@/components/admin/ComplaintActionModal';
import PriorityBadge from '@/components/complaints/PriorityBadge';
import StatusBadge from '@/components/complaints/StatusBadge';
import {
  ShieldCheck,
  RefreshCw,
  Search,
  Filter,
  ArrowUpDown,
  Eye,
  Building2,
  Calendar,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ExternalLink
} from 'lucide-react';

export default function AdminPage() {
  const { user, isLoading: authLoading, loginAsDemo } = useAuth();

  const [stats, setStats] = useState<AdminStatsData>({
    total: 0,
    active: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    highPriority: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    resolutionRate: 0,
  });

  const [analytics, setAnalytics] = useState<any | null>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'priority' | 'date'>('priority');

  // Modal inspection
  const [selectedComplaint, setSelectedComplaint] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, analyticsRes, complaintsRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/dashboard/analytics'),
        fetch(`/api/complaints?limit=100&sortBy=${sortBy}`),
      ]);

      if (statsRes.ok) {
        const s = await statsRes.json();
        if (s.success && s.stats) setStats(s.stats);
      }

      if (analyticsRes.ok) {
        const a = await analyticsRes.json();
        if (a.success && a.analytics) setAnalytics(a.analytics);
      }

      if (complaintsRes.ok) {
        const c = await complaintsRes.json();
        if (c.success && c.complaints) setComplaints(c.complaints);
      }
    } catch (err) {
      console.error('Admin page fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [sortBy]);

  const handleInspect = (complaint: any) => {
    setSelectedComplaint(complaint);
    setIsModalOpen(true);
  };

  // Client filtering
  const filteredComplaints = complaints.filter((c) => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (urgencyFilter !== 'ALL' && c.urgency !== urgencyFilter) return false;
    if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
    if (searchTerm) {
      const match =
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.department?.name && c.department.name.toLowerCase().includes(searchTerm.toLowerCase()));
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Modal for inspection & actions */}
      <ComplaintActionModal
        complaint={selectedComplaint}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpdated={fetchAdminData}
      />

      {/* Admin Operations Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-purple-500/20 text-purple-300 rounded-lg border border-purple-500/30">
              <ShieldCheck className="w-5 h-5 text-purple-400" />
            </span>
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
              Nagpur Municipal Corporation (NMC) & NMRDA
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Municipal Operations Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time urban grievance triage, AI severity prioritization, and cross-departmental dispatch.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAdminData}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Feed</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <AdminKPIStats stats={stats} />

      {/* Analytics Charts */}
      {analytics && <AdminAnalyticsCharts data={analytics} />}

      {/* Grievance Management Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Civic Grievance Management Registry
            </h3>
            <p className="text-xs text-slate-500">
              Ranked by composite Smart Priority Score (AI Severity × Urgency multiplier)
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ID, title, zone..."
                className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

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
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="ALL">All Urgencies</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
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
              <option value="REJECTED">Rejected</option>
            </select>

            <button
              onClick={() => setSortBy(sortBy === 'priority' ? 'date' : 'priority')}
              className="flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
              title="Toggle Sort Order"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort: {sortBy === 'priority' ? 'Smart Priority' : 'Date'}</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Tracking ID</th>
                <th className="py-3.5 px-4">Grievance Title & Zone</th>
                <th className="py-3.5 px-4">AI Urgency</th>
                <th className="py-3.5 px-4">Severity</th>
                <th className="py-3.5 px-4">Assigned Dept</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading municipal grievance records...
                  </td>
                </tr>
              ) : filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No grievances match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                    onClick={() => handleInspect(c)}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-sky-700 whitespace-nowrap">
                      {c.trackingNumber}
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-bold text-slate-900 group-hover:text-sky-600 transition truncate">
                        {c.title}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{c.area} {c.landmark ? `• ${c.landmark}` : ''}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge urgency={c.urgency} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-slate-800">{c.severityScore}</span>
                      <span className="text-[10px] text-slate-400">/100</span>
                      <span className="text-[10px] text-slate-500 block font-mono">P: {c.priorityScore}</span>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-slate-600 max-w-[160px] truncate">
                      {c.department?.name || 'Unassigned'}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={c.status} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-[11px] text-slate-500 font-mono">
                      {new Date(c.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleInspect(c)}
                        className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-lg text-xs font-bold transition flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
