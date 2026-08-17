import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const urgency = searchParams.get('urgency');
    const status = searchParams.get('status');

    const where: any = {
      latitude: { not: null },
      longitude: { not: null },
    };

    if (category && category !== 'ALL') {
      where.category = category;
    }
    if (urgency && urgency !== 'ALL') {
      where.urgency = urgency;
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        images: true,
        department: true,
        aiAnalysis: true,
      },
      orderBy: { priorityScore: 'desc' },
    });

    const features = complaints.map((c) => ({
      id: c.id,
      trackingNumber: c.trackingNumber,
      title: c.title,
      description: c.description,
      category: c.category,
      urgency: c.urgency,
      severityScore: c.severityScore,
      priorityScore: c.priorityScore,
      status: c.status,
      latitude: c.latitude!,
      longitude: c.longitude!,
      area: c.area,
      landmark: c.landmark,
      department: c.department?.name || 'General Municipal',
      imageUrl: c.images[0]?.url || null,
      createdAt: c.createdAt,
      aiReason: c.aiAnalysis?.reason || null,
    }));

    return NextResponse.json({
      success: true,
      count: features.length,
      complaints: features,
    });
  } catch (error) {
    console.error('Map complaints error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch map data' }, { status: 500 });
  }
}
