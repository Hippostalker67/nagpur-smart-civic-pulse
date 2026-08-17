'use client';

import React from 'react';
import { AlertTriangle, MapPin, Eye, ArrowRight, X } from 'lucide-react';
import Link from 'next/link';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

interface DuplicateItem {
  id: string;
  trackingNumber: string;
  title: string;
  category: string;
  urgency: string;
  status: string;
  area: string;
  landmark?: string | null;
  distanceMeters: number;
  createdAt: string;
  imageUrl?: string | null;
}

interface DuplicateWarningModalProps {
  isOpen: boolean;
  duplicates: DuplicateItem[];
  onProceed: () => void;
  onCancel: () => void;
}

export default function DuplicateWarningModal({
  isOpen,
  duplicates,
  onProceed,
  onCancel,
}: DuplicateWarningModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-amber-200 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Possible Duplicate Detected
              </h3>
              <p className="text-xs text-amber-800 font-medium">
                “A similar civic issue has already been reported nearby.”
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Our GIS duplicate detection engine identified active complaints reported within <strong>300 meters</strong> in the same category. You can view the existing issue below or proceed to submit your report anyway.
        </p>

        {/* Existing duplicates list */}
        <div className="space-y-3">
          {duplicates.map((dup) => (
            <div
              key={dup.id}
              className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-sky-700">{dup.trackingNumber}</span>
                <span className="text-[11px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded border">
                  ~{dup.distanceMeters}m away
                </span>
              </div>

              <div className="font-semibold text-xs text-slate-800 line-clamp-1">{dup.title}</div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <PriorityBadge urgency={dup.urgency} size="sm" />
                <StatusBadge status={dup.status} size="sm" />
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {dup.area} {dup.landmark ? `(${dup.landmark})` : ''}
                </span>
              </div>

              <div className="pt-2 flex justify-end">
                <Link
                  href={`/track/${dup.trackingNumber}`}
                  target="_blank"
                  className="text-xs font-semibold text-sky-600 hover:text-sky-800 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View this existing report</span>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel & Edit Report
          </button>
          <button
            type="button"
            onClick={onProceed}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition flex items-center justify-center gap-1.5"
          >
            <span>Proceed & Submit Anyway</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
