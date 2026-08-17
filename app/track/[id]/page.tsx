'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import PriorityBadge from '@/components/complaints/PriorityBadge';
import StatusBadge from '@/components/complaints/StatusBadge';
import AIDiagnosticCard from '@/components/complaints/AIDiagnosticCard';
import ComplaintStatusTimeline from '@/components/complaints/ComplaintStatusTimeline';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Building2,
  Share2,
  CheckCircle2,
  AlertCircle,
  FileText,
  RefreshCw,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function SingleTrackPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [complaint, setComplaint] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchComplaint() {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/complaints/${id}`);
        const data = await res.json();
        if (data.success && data.complaint) {
          setComplaint(data.complaint);
        } else {
          setError(data.error || `Grievance record '${id}' not found.`);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to connect to server.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchComplaint();
  }, [id]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-20 text-center space-y-4">
        <RefreshCw className="w-8 h-8 animate-spin text-sky-600 mx-auto" />
        <p className="text-sm font-semibold text-slate-600">Retrieving official municipal record...</p>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto border border-rose-200">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Grievance Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'No matching record exists.'}</p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/track"
            className="px-4 py-2 bg-sky-600 text-white text-xs font-bold rounded-xl shadow transition"
          >
            Search Another ID
          </Link>
          <Link
            href="/report"
            className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition"
          >
            Report New Issue
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(complaint.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="container mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Top Breadcrumb & Share */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/track"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tracker</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm transition"
          >
            <Share2 className="w-3.5 h-3.5 text-slate-500" />
            <span>{copied ? 'Link Copied!' : 'Share Record'}</span>
          </button>
          <Link
            href={`/map?focus=${complaint.trackingNumber}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl text-xs font-semibold text-sky-700 shadow-sm transition"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Pin on Map</span>
          </Link>
        </div>
      </div>

      {/* Main Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm sm:text-base font-extrabold bg-sky-50 text-sky-700 px-3 py-1 rounded-xl border border-sky-200">
              {complaint.trackingNumber}
            </span>
            <PriorityBadge
              urgency={complaint.urgency}
              severityScore={complaint.severityScore}
              priorityScore={complaint.priorityScore}
              size="md"
              showScore={true}
            />
          </div>

          <StatusBadge status={complaint.status} size="lg" />
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          {complaint.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Reported on: {formattedDate}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <strong className="text-slate-700">{complaint.area}</strong>
            {complaint.landmark ? `(${complaint.landmark})` : ''}
          </span>
          {complaint.department && (
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <strong className="text-slate-700">{complaint.department.name}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Visual Timeline Stepper */}
      <ComplaintStatusTimeline
        currentStatus={complaint.status}
        history={complaint.statusHistory}
      />

      {/* Photographic Evidence & Description */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          Grievance Evidence & Location Context
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Photo Evidence */}
          <div>
            {complaint.images && complaint.images.length > 0 ? (
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900">
                <img
                  src={complaint.images[0].url}
                  alt={complaint.title}
                  className="w-full h-72 object-cover object-center hover:scale-105 transition-transform duration-500"
                />
              </div>
            ) : (
              <div className="h-72 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-400 p-6 text-center">
                No photographic evidence was attached by the reporting citizen.
              </div>
            )}
          </div>

          {/* Description & Urban Details */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Full Description
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {complaint.description}
              </p>
            </div>

            <div className="bg-sky-50/60 p-4 rounded-2xl border border-sky-100 space-y-2 text-xs">
              <div className="font-bold text-sky-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-sky-600" />
                <span>Geographic & Administrative Details</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                <div>Zone: <strong className="text-slate-800">{complaint.area}</strong></div>
                <div>Ward: <strong className="text-slate-800">{complaint.wardNumber || 'NMC Zone'}</strong></div>
                <div>Landmark: <strong className="text-slate-800">{complaint.landmark || 'N/A'}</strong></div>
                <div>Coordinates: <span className="font-mono">{complaint.latitude?.toFixed(4)}, {complaint.longitude?.toFixed(4)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Diagnostic Assessment Card */}
      {complaint.aiAnalysis && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-600" />
            <span>AI Autonomous Classification Assessment</span>
          </h3>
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
        </div>
      )}
    </div>
  );
}
