'use client';

import React from 'react';
import { BarChart3, PieChart, TrendingUp, Building2, ShieldCheck } from 'lucide-react';

interface CategoryData {
  name: string;
  count: number;
}

interface UrgencyData {
  name: string;
  count: number;
}

interface DepartmentData {
  name: string;
  total: number;
  resolved: number;
  pending: number;
  rate: number;
}

interface TrendData {
  date: string;
  submitted: number;
  resolved: number;
}

interface AdminAnalyticsProps {
  data: {
    byCategory: CategoryData[];
    byUrgency: UrgencyData[];
    byDepartment: DepartmentData[];
    trend: TrendData[];
    totalReports: number;
  };
}

export default function AdminAnalyticsCharts({ data }: AdminAnalyticsProps) {
  const maxCategoryCount = Math.max(...(data.byCategory.map((c) => c.count) || [1]), 1);
  const totalUrgency = data.byUrgency.reduce((sum, u) => sum + u.count, 0) || 1;

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toUpperCase()) {
      case 'CRITICAL':
        return '#dc2626';
      case 'HIGH':
        return '#ea580c';
      case 'MEDIUM':
        return '#0284c7';
      case 'LOW':
      default:
        return '#059669';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Grievances by Civic Category */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Grievances by Civic Category</h3>
              <p className="text-[11px] text-slate-500">Distribution across NMC municipal service areas</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {data.byCategory.map((cat, idx) => {
            const percentage = Math.round((cat.count / maxCategoryCount) * 100);
            return (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span className="truncate max-w-[240px]">{cat.name}</span>
                  <span className="font-mono text-slate-900">
                    {cat.count} <span className="text-[10px] text-slate-400">reports</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden flex">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart 2: Grievances by Urgency & Severity Tiers */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <PieChart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">AI Urgency Distribution</h3>
              <p className="text-[11px] text-slate-500">Triage split by AI emergency classifier</p>
            </div>
          </div>
        </div>

        {/* Stacked Urgency Bar */}
        <div className="pt-2">
          <div className="w-full h-6 rounded-xl overflow-hidden flex shadow-inner bg-slate-100">
            {data.byUrgency.map((u, i) => {
              const pct = (u.count / totalUrgency) * 100;
              if (pct === 0) return null;
              return (
                <div
                  key={i}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: getUrgencyColor(u.name),
                  }}
                  className="h-full transition-all hover:opacity-90"
                  title={`${u.name}: ${u.count} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>

          {/* Legend Grid */}
          <div className="grid grid-cols-2 gap-3 mt-6">
            {data.byUrgency.map((u, i) => {
              const pct = Math.round((u.count / totalUrgency) * 100);
              const color = getUrgencyColor(u.name);
              return (
                <div
                  key={i}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    ></span>
                    <span className="text-xs font-bold text-slate-800">{u.name}</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-sm font-extrabold text-slate-900">{u.count}</span>
                    <span className="text-[10px] text-slate-500 ml-1">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chart 3: Grievance Trend Over Time */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">7-Day Civic Inflow & Resolution</h3>
              <p className="text-[11px] text-slate-500">Daily intake vs cases cleared</p>
            </div>
          </div>
        </div>

        <div className="h-44 flex items-end justify-between gap-3 pt-6 px-2 border-b border-slate-200">
          {data.trend.map((t, idx) => {
            const maxVal = Math.max(...data.trend.map((x) => Math.max(x.submitted, x.resolved, 1)), 5);
            const submittedHeight = (t.submitted / maxVal) * 100;
            const resolvedHeight = (t.resolved / maxVal) * 100;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 h-32">
                  {/* Submitted bar */}
                  <div
                    style={{ height: `${Math.max(8, submittedHeight)}%` }}
                    className="w-1/2 bg-sky-500 rounded-t-md transition-all hover:bg-sky-600"
                    title={`Submitted on ${t.date}: ${t.submitted}`}
                  ></div>
                  {/* Resolved bar */}
                  <div
                    style={{ height: `${Math.max(8, resolvedHeight)}%` }}
                    className="w-1/2 bg-emerald-500 rounded-t-md transition-all hover:bg-emerald-600"
                    title={`Resolved on ${t.date}: ${t.resolved}`}
                  ></div>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 truncate w-full text-center">
                  {t.date}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-6 mt-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-sky-700">
            <span className="w-3 h-3 bg-sky-500 rounded-sm"></span>
            <span>New Grievances</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-700">
            <span className="w-3 h-3 bg-emerald-500 rounded-sm"></span>
            <span>Resolved Cases</span>
          </div>
        </div>
      </div>

      {/* Chart 4: Department Performance & Workload */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Department Resolution Efficiency</h3>
                <p className="text-[11px] text-slate-500">Caseload clearance by municipal department</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
            {data.byDepartment.map((dept, idx) => (
              <div key={idx} className="p-2.5 rounded-xl border border-slate-100 bg-slate-50 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 truncate max-w-[220px]">{dept.name}</span>
                  <span className="text-xs font-mono font-bold text-indigo-700">{dept.rate}% rate</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden flex">
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${dept.rate}%` }}
                    title={`Resolved: ${dept.resolved}`}
                  ></div>
                  <div
                    className="bg-amber-400 h-full"
                    style={{ width: `${100 - dept.rate}%` }}
                    title={`Pending: ${dept.pending}`}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Total: {dept.total}</span>
                  <span>{dept.resolved} Resolved • {dept.pending} Active</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
