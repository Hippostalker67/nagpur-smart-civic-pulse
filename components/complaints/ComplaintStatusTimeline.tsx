'use client';

import React from 'react';
import { Check, Clock, Cpu, UserCheck, Wrench, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

interface HistoryItem {
  id: string;
  status: string;
  note?: string | null;
  createdAt: string | Date;
  changedByUser?: {
    name: string;
    role: string;
  } | null;
}

interface ComplaintStatusTimelineProps {
  currentStatus: string;
  history?: HistoryItem[];
}

const STEPS = [
  { key: 'SUBMITTED', label: 'Report Submitted', icon: Clock, desc: 'Citizen registered grievance with photo & location' },
  { key: 'AI_ANALYZED', label: 'AI Analysis Completed', icon: Cpu, desc: 'Local AI assessed severity, urgency & department' },
  { key: 'ASSIGNED', label: 'Assigned to Dept', icon: UserCheck, desc: 'Routed to responsible municipal zonal officer' },
  { key: 'IN_PROGRESS', label: 'Work in Progress', icon: Wrench, desc: 'Field crew mobilized and ground repair active' },
  { key: 'RESOLVED', label: 'Resolved', icon: CheckCircle2, desc: 'Civic issue verified and rectified' },
];

export default function ComplaintStatusTimeline({
  currentStatus,
  history = [],
}: ComplaintStatusTimelineProps) {
  const isRejected = currentStatus === 'REJECTED';

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
        return 0;
      case 'AI_ANALYZED':
        return 1;
      case 'ASSIGNED':
        return 2;
      case 'IN_PROGRESS':
        return 3;
      case 'RESOLVED':
        return 4;
      case 'REJECTED':
        return 4;
      default:
        return 0;
    }
  };

  const currentIndex = getStepIndex(currentStatus);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span>Grievance Lifecycle Timeline</span>
            {isRejected && (
              <span className="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold border border-rose-200">
                CLOSED / REJECTED
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Transparent live tracking from citizen report to municipal rectification
          </p>
        </div>
      </div>

      {/* Horizontal Stepper for Desktop */}
      <div className="hidden md:flex items-center justify-between relative mb-8 px-4">
        {/* Continuous background bar */}
        <div className="absolute top-1/2 left-8 right-8 -translate-y-1/2 h-1 bg-slate-100 z-0"></div>
        {/* Active progress bar */}
        <div
          className={`absolute top-1/2 left-8 -translate-y-1/2 h-1 transition-all duration-500 z-0 ${
            isRejected ? 'bg-rose-500' : 'bg-sky-600'
          }`}
          style={{
            width: `${Math.min(100, (currentIndex / (STEPS.length - 1)) * 100)}%`,
          }}
        ></div>

        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentIndex || (idx === currentIndex && currentStatus === 'RESOLVED');
          const isCurrent = idx === currentIndex && currentStatus !== 'RESOLVED' && !isRejected;
          const isStepRejected = idx === 4 && isRejected;

          const StepIcon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10 text-center max-w-[110px]">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-md ${
                  isStepRejected
                    ? 'bg-rose-600 text-white ring-4 ring-rose-100'
                    : isCompleted
                    ? 'bg-sky-600 text-white ring-4 ring-sky-100'
                    : isCurrent
                    ? 'bg-white text-sky-600 border-2 border-sky-600 ring-4 ring-sky-100 pulse-step'
                    : 'bg-slate-100 text-slate-400 border border-slate-300'
                }`}
              >
                {isStepRejected ? (
                  <XCircle className="w-5 h-5" />
                ) : isCompleted ? (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <StepIcon className="w-4 h-4" />
                )}
              </div>
              <span
                className={`text-xs mt-2 font-semibold ${
                  isStepRejected
                    ? 'text-rose-700'
                    : isCompleted || isCurrent
                    ? 'text-slate-900'
                    : 'text-slate-400'
                }`}
              >
                {isStepRejected ? 'Closed' : step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Detailed Status Event Log */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Status Updates & Municipal Remarks
        </h4>

        {history.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No historical status logs recorded yet.</p>
        ) : (
          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {history.map((item, index) => {
              const formattedDate = new Date(item.createdAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              });

              return (
                <div key={item.id || index} className="relative group">
                  <div className="absolute -left-6 top-1.5 w-3 h-3 rounded-full bg-sky-600 ring-4 ring-white border-2 border-sky-200"></div>
                  <div className="bg-slate-50 hover:bg-slate-100/80 p-3.5 rounded-xl border border-slate-200/80 transition">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                        {item.status}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono">{formattedDate}</span>
                    </div>
                    {item.note && (
                      <p className="text-xs text-slate-700 mt-2 leading-relaxed">{item.note}</p>
                    )}
                    {item.changedByUser && (
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <span>Updated by:</span>
                        <strong className="text-slate-700">{item.changedByUser.name}</strong>
                        <span>({item.changedByUser.role})</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
