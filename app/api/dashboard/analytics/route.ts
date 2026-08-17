import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const allComplaints = await prisma.complaint.findMany({
      select: {
        id: true,
        category: true,
        urgency: true,
        status: true,
        severityScore: true,
        priorityScore: true,
        createdAt: true,
        department: {
          select: {
            name: true,
            code: true,
          },
        },
      },
    });

    // 1. By Category
    const categoryCounts: Record<string, number> = {};
    allComplaints.forEach((c) => {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    });
    const byCategory = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      count,
    })).sort((a, b) => b.count - a.count);

    // 2. By Urgency
    const urgencyCounts: Record<string, number> = {
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };
    allComplaints.forEach((c) => {
      urgencyCounts[c.urgency] = (urgencyCounts[c.urgency] || 0) + 1;
    });
    const byUrgency = Object.entries(urgencyCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // 3. By Department
    const departmentCounts: Record<string, { total: number; resolved: number }> = {};
    allComplaints.forEach((c) => {
      const deptName = c.department?.name || 'Unassigned / General';
      if (!departmentCounts[deptName]) {
        departmentCounts[deptName] = { total: 0, resolved: 0 };
      }
      departmentCounts[deptName].total += 1;
      if (c.status === 'RESOLVED') {
        departmentCounts[deptName].resolved += 1;
      }
    });
    const byDepartment = Object.entries(departmentCounts).map(([name, data]) => ({
      name,
      total: data.total,
      resolved: data.resolved,
      pending: data.total - data.resolved,
      rate: data.total > 0 ? Math.round((data.resolved / data.total) * 100) : 0,
    }));

    // 4. Trend Over Time (past 7 days)
    const daysMap: Record<string, { date: string; submitted: number; resolved: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      daysMap[dateStr] = { date: dateStr, submitted: 0, resolved: 0 };
    }

    allComplaints.forEach((c) => {
      const dateStr = new Date(c.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      if (daysMap[dateStr]) {
        daysMap[dateStr].submitted += 1;
        if (c.status === 'RESOLVED') {
          daysMap[dateStr].resolved += 1;
        }
      }
    });

    const trend = Object.values(daysMap);

    return NextResponse.json({
      success: true,
      analytics: {
        byCategory,
        byUrgency,
        byDepartment,
        trend,
        totalReports: allComplaints.length,
      },
    });
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to compute analytics' }, { status: 500 });
  }
}
