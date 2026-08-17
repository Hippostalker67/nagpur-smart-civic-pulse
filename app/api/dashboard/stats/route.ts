import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    const where: any = {};
    if (userId) {
      where.userId = userId;
    }

    const [
      total,
      submitted,
      aiAnalyzed,
      assigned,
      inProgress,
      resolved,
      rejected,
      criticalCount,
      highCount,
      mediumCount,
      lowCount,
    ] = await Promise.all([
      prisma.complaint.count({ where }),
      prisma.complaint.count({ where: { ...where, status: 'SUBMITTED' } }),
      prisma.complaint.count({ where: { ...where, status: 'AI_ANALYZED' } }),
      prisma.complaint.count({ where: { ...where, status: 'ASSIGNED' } }),
      prisma.complaint.count({ where: { ...where, status: 'IN_PROGRESS' } }),
      prisma.complaint.count({ where: { ...where, status: 'RESOLVED' } }),
      prisma.complaint.count({ where: { ...where, status: 'REJECTED' } }),
      prisma.complaint.count({ where: { ...where, urgency: 'CRITICAL' } }),
      prisma.complaint.count({ where: { ...where, urgency: 'HIGH' } }),
      prisma.complaint.count({ where: { ...where, urgency: 'MEDIUM' } }),
      prisma.complaint.count({ where: { ...where, urgency: 'LOW' } }),
    ]);

    const activeCount = submitted + aiAnalyzed + assigned + inProgress;
    const highPriorityCount = criticalCount + highCount;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    return NextResponse.json({
      success: true,
      stats: {
        total,
        active: activeCount,
        pending: submitted + aiAnalyzed,
        inProgress: inProgress + assigned,
        resolved,
        rejected,
        highPriority: highPriorityCount,
        critical: criticalCount,
        high: highCount,
        medium: mediumCount,
        low: lowCount,
        resolutionRate,
      },
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ success: false, error: 'Failed to compute stats' }, { status: 500 });
  }
}
