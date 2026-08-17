import React from 'react';
import { FileText, Clock, AlertTriangle, Flame, CheckCircle2, TrendingUp } from 'lucide-react';

export interface AdminStatsData {
  total: number;
  active: number;
  pending: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  highPriority: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  resolutionRate: number;
}

interface AdminKPIStatsProps {
  stats: AdminStatsData;
}

export default function AdminKPIStats({ stats }: AdminKPIStatsProps) {
  const kpis = [
    {
      title: 'Total Grievances',
      value: stats.total,
      subtext: 'Filed across all NMC zones',
      icon: FileText,
      color: 'from-blue-600 to-sky-600',
      textColor: 'text-sky-600',
      bgLight: 'bg-sky-50',
    },
    {
      title: 'Active Pending',
      value: stats.active,
      subtext: `${stats.pending} awaiting dept triage`,
      icon: Clock,
      color: 'from-amber-500 to-orange-500',
      textColor: 'text-amber-600',
      bgLight: 'bg-amber-50',
    },
    {
      title: 'Critical Emergencies',
      value: stats.critical,
      subtext: 'Life & safety hazard priority',
      icon: Flame,
      color: 'from-red-600 to-rose-700',
      textColor: 'text-red-600',
      bgLight: 'bg-red-50',
      pulse: stats.critical > 0,
    },
    {
      title: 'High Urgency',
      value: stats.high,
      subtext: 'Major public disruption',
      icon: AlertTriangle,
      color: 'from-orange-500 to-amber-600',
      textColor: 'text-orange-600',
      bgLight: 'bg-orange-50',
    },
    {
      title: 'Resolved Grievances',
      value: stats.resolved,
      subtext: 'Rectified on ground',
      icon: CheckCircle2,
      color: 'from-emerald-600 to-teal-600',
      textColor: 'text-emerald-600',
      bgLight: 'bg-emerald-50',
    },
    {
      title: 'Resolution Rate',
      value: `${stats.resolutionRate}%`,
      subtext: `${stats.resolved} of ${stats.total} total cases`,
      icon: TrendingUp,
      color: 'from-indigo-600 to-purple-600',
      textColor: 'text-indigo-600',
      bgLight: 'bg-indigo-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {kpis.map((kpi, index) => {
        const Icon = kpi.icon;
        return (
          <div
            key={index}
            className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 line-clamp-1">{kpi.title}</span>
              <div className={`p-2 rounded-xl ${kpi.bgLight} ${kpi.textColor}`}>
                <Icon className={`w-4 h-4 ${kpi.pulse ? 'animate-pulse' : ''}`} />
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900 tracking-tight">{kpi.value}</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1 line-clamp-1">{kpi.subtext}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
