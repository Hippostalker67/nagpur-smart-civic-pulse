import React from 'react';
import { getUrgencyBadgeConfig } from '@/lib/utils/priority';
import { AlertCircle, Flame, Info, CheckCircle2 } from 'lucide-react';

interface PriorityBadgeProps {
  urgency: string;
  severityScore?: number;
  priorityScore?: number;
  size?: 'sm' | 'md' | 'lg';
  showScore?: boolean;
}

export default function PriorityBadge({
  urgency,
  severityScore,
  priorityScore,
  size = 'md',
  showScore = false,
}: PriorityBadgeProps) {
  const config = getUrgencyBadgeConfig(urgency);

  const getIcon = () => {
    switch (urgency.toUpperCase()) {
      case 'CRITICAL':
        return <Flame className="w-3.5 h-3.5 text-red-600 animate-pulse" />;
      case 'HIGH':
        return <AlertCircle className="w-3.5 h-3.5 text-amber-600" />;
      case 'MEDIUM':
        return <Info className="w-3.5 h-3.5 text-blue-600" />;
      case 'LOW':
      default:
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
    }
  };

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      <span
        className={`inline-flex items-center font-semibold rounded-full border shadow-sm ${config.badgeClass} ${sizeClasses[size]}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`}></span>
        <span>{config.label}</span>
      </span>

      {showScore && severityScore !== undefined && (
        <span className="inline-flex items-center text-[11px] font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md border border-slate-200">
          Severity: <strong className="ml-1 text-slate-900">{severityScore}</strong>/100
        </span>
      )}

      {priorityScore !== undefined && (
        <span
          className={`inline-flex items-center text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border ${
            priorityScore >= 100
              ? 'bg-red-50 text-red-700 border-red-200'
              : priorityScore >= 70
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-slate-50 text-slate-700 border-slate-200'
          }`}
          title="Calculated composite Smart Priority Score based on AI severity and urgency weight"
        >
          Priority: {priorityScore}
        </span>
      )}
    </div>
  );
}
