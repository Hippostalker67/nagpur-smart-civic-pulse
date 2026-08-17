import React from 'react';
import { getStatusBadgeConfig } from '@/lib/utils/priority';
import { Clock, Cpu, UserCheck, Wrench, CheckCircle2, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export default function StatusBadge({ status, size = 'md', showIcon = true }: StatusBadgeProps) {
  const config = getStatusBadgeConfig(status);

  const getIcon = () => {
    switch (status.toUpperCase()) {
      case 'SUBMITTED':
        return <Clock className="w-3.5 h-3.5 text-slate-500" />;
      case 'AI_ANALYZED':
        return <Cpu className="w-3.5 h-3.5 text-cyan-600" />;
      case 'ASSIGNED':
        return <UserCheck className="w-3.5 h-3.5 text-indigo-600" />;
      case 'IN_PROGRESS':
        return <Wrench className="w-3.5 h-3.5 text-amber-600" />;
      case 'RESOLVED':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'REJECTED':
        return <XCircle className="w-3.5 h-3.5 text-rose-600" />;
      default:
        return null;
    }
  };

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1 font-medium',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-sm ${config.badgeClass} ${sizeClasses[size]}`}
    >
      {showIcon && getIcon()}
      <span>{config.label}</span>
    </span>
  );
}
