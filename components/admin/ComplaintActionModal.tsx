'use client';

import React, { useState, useEffect } from 'react';
import PriorityBadge from '@/components/complaints/PriorityBadge';
import StatusBadge from '@/components/complaints/StatusBadge';
import AIDiagnosticCard from '@/components/complaints/AIDiagnosticCard';
import ComplaintStatusTimeline from '@/components/complaints/ComplaintStatusTimeline';
import {
  X,
  Building2,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Calendar,
  User,
  Phone,
  FileText,
  Send,
  MessageSquare,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface ComplaintDetail {
  id: string;
  trackingNumber: string;
  title: string;
  description: string;
  category: string;
  urgency: string;
  severityScore: number;
  priorityScore: number;
  status: string;
  latitude?: number | null;
  longitude?: number | null;
  area: string;
  wardNumber?: string | null;
  landmark?: string | null;
  address?: string | null;
  createdAt: string;
  departmentId?: string | null;
  department?: Department | null;
  images: Array<{ url: string; filename: string }>;
  aiAnalysis?: any;
  statusHistory: any[];
  adminNotes: any[];
  user?: {
    name: string;
    email: string;
    phone?: string | null;
  };
}

interface ComplaintActionModalProps {
  complaint: ComplaintDetail | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function ComplaintActionModal({
  complaint,
  isOpen,
  onClose,
  onUpdated,
}: ComplaintActionModalProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [statusNote, setStatusNote] = useState<string>('');
  const [adminNoteInput, setAdminNoteInput] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'ai' | 'timeline' | 'notes'>('overview');

  useEffect(() => {
    if (complaint) {
      setSelectedDeptId(complaint.departmentId || '');
      setSelectedStatus(complaint.status);
      setStatusNote('');
      setAdminNoteInput('');
    }
  }, [complaint]);

  useEffect(() => {
    async function loadDepartments() {
      try {
        const res = await fetch('/api/departments');
        const data = await res.json();
        if (data.success && data.departments) {
          setDepartments(data.departments);
        }
      } catch (err) {
        console.error('Failed to load departments:', err);
      }
    }
    if (isOpen) loadDepartments();
  }, [isOpen]);

  if (!isOpen || !complaint) return null;

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: selectedStatus,
          departmentId: selectedDeptId || undefined,
          note: statusNote || undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        onUpdated();
        onClose();
      } else {
        alert(data.error || 'Failed to update status');
      }
    } catch (err: any) {
      alert(err.message || 'Network error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReanalyze = async () => {
    setIsReanalyzing(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}/analyze`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        onUpdated();
        alert('AI re-analysis completed successfully!');
      } else {
        alert(data.error || 'AI analysis failed');
      }
    } catch (err: any) {
      alert(err.message || 'Error running AI analysis');
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleSaveDepartmentOnly = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentId: selectedDeptId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onUpdated();
        alert('Department assignment updated successfully.');
      } else {
        alert(data.error || 'Update failed');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold bg-sky-500/20 text-sky-300 px-2.5 py-0.5 rounded-md border border-sky-500/30">
                {complaint.trackingNumber}
              </span>
              <PriorityBadge urgency={complaint.urgency} size="sm" />
              <StatusBadge status={complaint.status} size="sm" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white line-clamp-1">
              {complaint.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 gap-2 text-xs font-semibold text-slate-600">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-3 border-b-2 transition ${
              activeTab === 'overview'
                ? 'border-sky-600 text-sky-700 font-bold bg-white'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Grievance Details
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'ai'
                ? 'border-sky-600 text-sky-700 font-bold bg-white'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>AI Diagnostic Engine</span>
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`py-3 px-3 border-b-2 transition ${
              activeTab === 'timeline'
                ? 'border-sky-600 text-sky-700 font-bold bg-white'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Timeline & History ({complaint.statusHistory?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`py-3 px-3 border-b-2 transition ${
              activeTab === 'notes'
                ? 'border-sky-600 text-sky-700 font-bold bg-white'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Officer Notes ({complaint.adminNotes?.length || 0})
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Complaint Details & Image */}
              <div className="space-y-4">
                {complaint.images && complaint.images.length > 0 ? (
                  <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm relative group bg-slate-900 max-h-64">
                    <img
                      src={complaint.images[0].url}
                      alt={complaint.title}
                      className="w-full h-64 object-cover object-center"
                    />
                    <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur px-2.5 py-1 rounded-md text-[11px] text-white font-mono">
                      Photographic Evidence Attached
                    </div>
                  </div>
                ) : (
                  <div className="p-8 bg-slate-100 rounded-xl text-center text-xs text-slate-500 border border-slate-200">
                    No photographic evidence attached with this complaint.
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Grievance Description
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    {complaint.description}
                  </p>
                </div>

                {/* Location & Citizen Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <div className="font-bold text-slate-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-sky-600" />
                      <span>Urban Zone & Landmark</span>
                    </div>
                    <div className="text-slate-900 font-semibold">{complaint.area}</div>
                    <div className="text-slate-500 text-[11px]">
                      {complaint.landmark || 'No specific landmark'}
                    </div>
                    {complaint.wardNumber && (
                      <div className="text-slate-500 text-[11px]">{complaint.wardNumber}</div>
                    )}
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <div className="font-bold text-slate-700 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-sky-600" />
                      <span>Reported By</span>
                    </div>
                    <div className="text-slate-900 font-semibold">{complaint.user?.name || 'Citizen'}</div>
                    <div className="text-slate-500 text-[11px]">{complaint.user?.email || 'N/A'}</div>
                    {complaint.user?.phone && (
                      <div className="text-slate-500 text-[11px]">{complaint.user.phone}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Municipal Action Control Panel */}
              <div className="space-y-5 bg-sky-50/50 p-5 rounded-2xl border border-sky-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-sky-700" />
                    <span>Municipal Action Panel</span>
                  </h4>
                  <button
                    type="button"
                    onClick={handleReanalyze}
                    disabled={isReanalyzing}
                    className="text-xs font-semibold text-sky-700 hover:text-sky-900 flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-sky-200 shadow-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isReanalyzing ? 'animate-spin' : ''}`} />
                    <span>{isReanalyzing ? 'Analyzing...' : 'Re-Run AI'}</span>
                  </button>
                </div>

                <form onSubmit={handleUpdateStatus} className="space-y-4">
                  {/* Department Assignment */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Assign Responsible Department
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={selectedDeptId}
                        onChange={(e) => setSelectedDeptId(e.target.value)}
                        className="flex-1 text-xs font-medium bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                      >
                        <option value="">-- Select Municipal Department --</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name} ({dept.code})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleSaveDepartmentOnly}
                        disabled={isSubmitting}
                        className="px-3 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl"
                      >
                        Save Dept
                      </button>
                    </div>
                  </div>

                  {/* Status Changer */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Update Grievance Status
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    >
                      <option value="SUBMITTED">1. SUBMITTED (Citizen Report)</option>
                      <option value="AI_ANALYZED">2. AI_ANALYZED (Triaged)</option>
                      <option value="ASSIGNED">3. ASSIGNED (Zonal Department)</option>
                      <option value="IN_PROGRESS">4. IN_PROGRESS (Ground Work Active)</option>
                      <option value="RESOLVED">5. RESOLVED (Verified Rectified)</option>
                      <option value="REJECTED">6. REJECTED / CLOSED</option>
                    </select>
                  </div>

                  {/* Status Transition Remark */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Status Change Remark / Field Note
                    </label>
                    <textarea
                      rows={3}
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="e.g. Dispatched pothole cold-mix repair truck to Medical Square. Work scheduled completion by 4:00 PM."
                      className="w-full text-xs bg-white border border-slate-300 rounded-xl p-3 text-slate-800 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    />
                  </div>

                  {/* Submit Status Update */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs shadow-md shadow-sky-600/20 transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isSubmitting ? 'Updating Database...' : 'Save & Persist Status Update'}</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div>
              {complaint.aiAnalysis ? (
                <AIDiagnosticCard
                  category={complaint.aiAnalysis.category}
                  urgency={complaint.aiAnalysis.urgency}
                  severityScore={complaint.aiAnalysis.severityScore}
                  departmentSuggested={complaint.aiAnalysis.departmentSuggested}
                  reason={complaint.aiAnalysis.reason}
                  modelUsed={complaint.aiAnalysis.modelUsed}
                  confidence={complaint.aiAnalysis.confidence}
                  priorityScore={complaint.priorityScore}
                />
              ) : (
                <div className="p-8 text-center text-slate-500 text-sm">
                  No AI analysis record found for this complaint.
                  <button
                    onClick={handleReanalyze}
                    className="block mx-auto mt-3 px-4 py-2 bg-sky-600 text-white text-xs font-bold rounded-lg"
                  >
                    Run AI Analysis Now
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'timeline' && (
            <ComplaintStatusTimeline
              currentStatus={complaint.status}
              history={complaint.statusHistory}
            />
          )}

          {activeTab === 'notes' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Internal Administrative Remarks
              </h4>
              {complaint.adminNotes && complaint.adminNotes.length > 0 ? (
                <div className="space-y-2.5">
                  {complaint.adminNotes.map((note: any, i: number) => (
                    <div key={i} className="p-3 bg-slate-50 border rounded-xl text-xs">
                      <div className="flex justify-between text-slate-500 mb-1">
                        <span className="font-semibold text-slate-800">{note.author?.name || 'Officer'}</span>
                        <span className="font-mono">{new Date(note.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-800">{note.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No internal administrative notes logged yet.</p>
              )}
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-between items-center text-xs">
          <span className="text-slate-500">
            Registered: {new Date(complaint.createdAt).toLocaleString('en-IN')}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
