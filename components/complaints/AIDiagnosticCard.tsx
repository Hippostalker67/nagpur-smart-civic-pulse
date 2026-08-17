'use client';

import React from 'react';
import { Sparkles, Bot, Shield, AlertTriangle, Building2, CheckCircle, Info } from 'lucide-react';
import PriorityBadge from './PriorityBadge';

interface AIDiagnosticCardProps {
  category: string;
  urgency: string;
  severityScore: number;
  departmentSuggested: string;
  reason: string;
  modelUsed?: string;
  confidence?: number;
  priorityScore?: number;
}

export default function AIDiagnosticCard({
  category,
  urgency,
  severityScore,
  departmentSuggested,
  reason,
  modelUsed = 'lm-studio-local',
  confidence = 0.95,
  priorityScore,
}: AIDiagnosticCardProps) {
  // Severity score colors
  const getSeverityGradient = (score: number) => {
    if (score >= 80) return 'from-red-500 to-rose-600';
    if (score >= 60) return 'from-amber-500 to-orange-500';
    if (score >= 40) return 'from-blue-500 to-sky-500';
    return 'from-emerald-500 to-teal-500';
  };

  const getSeverityLabel = (score: number) => {
    if (score >= 80) return 'Severe Hazard';
    if (score >= 60) return 'Moderate Impact';
    if (score >= 40) return 'Standard Inconvenience';
    return 'Minor / Routine';
  };

  const isLMStudio = modelUsed.toLowerCase().includes('lm-studio');

  return (
    <div className="bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-sky-800/40 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-slate-950 shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm sm:text-base text-white">AI Diagnostic Assessment</h3>
              <span className="bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-sky-400" />
                {isLMStudio ? 'LM Studio LLM' : 'Smart Heuristic Engine'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Autonomous civic classifier & priority computation</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-slate-400 font-mono block">Engine: {modelUsed}</span>
          <span className="text-[10px] text-emerald-400 font-mono">Confidence: {Math.round(confidence * 100)}%</span>
        </div>
      </div>

      {/* Key Diagnostic Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5">
        {/* Metric 1: Severity Score Gauge */}
        <div className="bg-slate-800/60 backdrop-blur rounded-xl p-4 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex justify-between items-center text-xs text-slate-300 font-medium">
            <span>Severity Score</span>
            <span className="text-[10px] text-slate-400 font-mono">{getSeverityLabel(severityScore)}</span>
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-white">{severityScore}</span>
            <span className="text-xs text-slate-400 font-mono">/ 100</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-700/80 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getSeverityGradient(severityScore)} rounded-full transition-all duration-700`}
              style={{ width: `${severityScore}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 2: AI Urgency Tier */}
        <div className="bg-slate-800/60 backdrop-blur rounded-xl p-4 border border-slate-700/50 flex flex-col justify-between">
          <div className="text-xs text-slate-300 font-medium">AI Urgency Level</div>
          <div className="my-2">
            <PriorityBadge urgency={urgency} size="lg" />
          </div>
          <div className="text-[11px] text-slate-400">
            {urgency === 'CRITICAL' && 'Immediate life safety response required'}
            {urgency === 'HIGH' && 'Expedited municipal field response within 24h'}
            {urgency === 'MEDIUM' && 'Scheduled municipal maintenance within 48-72h'}
            {urgency === 'LOW' && 'Standard municipal maintenance cycle'}
          </div>
        </div>

        {/* Metric 3: Department Routing */}
        <div className="bg-slate-800/60 backdrop-blur rounded-xl p-4 border border-slate-700/50 flex flex-col justify-between">
          <div className="text-xs text-slate-300 font-medium flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5 text-sky-400" />
            <span>Assigned Department</span>
          </div>
          <div className="my-2 font-bold text-xs sm:text-sm text-sky-200 line-clamp-2">
            {departmentSuggested}
          </div>
          <div className="text-[10px] text-slate-400 font-mono">
            Category: <strong className="text-slate-200">{category}</strong>
          </div>
        </div>
      </div>

      {/* AI Reasoning Rationale */}
      <div className="bg-sky-950/40 rounded-xl p-4 border border-sky-800/50">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300 mb-1.5">
          <Info className="w-3.5 h-3.5 text-sky-400" />
          <span>AI Classification Rationale:</span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed font-sans">
          &ldquo;{reason}&rdquo;
        </p>
      </div>
    </div>
  );
}
