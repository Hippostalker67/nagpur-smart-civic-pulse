import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { calculateDistanceMeters } from '@/lib/utils/geo';
import { duplicateCheckSchema } from '@/lib/validation/complaintSchema';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = duplicateCheckSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json({ success: false, error: 'Invalid coordinates' }, { status: 400 });
    }

    const { latitude, longitude, category, radiusMeters = 350 } = validated.data;

    // Search active complaints created in the last 21 days
    const recentThreshold = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000);

    const candidateComplaints = await prisma.complaint.findMany({
      where: {
        createdAt: { gte: recentThreshold },
        status: { notIn: ['RESOLVED', 'REJECTED'] },
        latitude: { not: null },
        longitude: { not: null },
        ...(category ? { category } : {}),
      },
      include: {
        images: true,
        aiAnalysis: true,
      },
    });

    const nearbyDuplicates = candidateComplaints
      .map((c) => {
        const distance = calculateDistanceMeters(
          { latitude, longitude },
          { latitude: c.latitude!, longitude: c.longitude! }
        );
        return { ...c, distanceMeters: Math.round(distance) };
      })
      .filter((c) => c.distanceMeters <= radiusMeters)
      .sort((a, b) => a.distanceMeters - b.distanceMeters);

    const hasDuplicate = nearbyDuplicates.length > 0;

    return NextResponse.json({
      success: true,
      hasDuplicate,
      message: hasDuplicate
        ? 'A similar civic issue has already been reported nearby.'
        : 'No similar active complaints found nearby.',
      duplicates: nearbyDuplicates.slice(0, 3).map((d) => ({
        id: d.id,
        trackingNumber: d.trackingNumber,
        title: d.title,
        category: d.category,
        urgency: d.urgency,
        status: d.status,
        area: d.area,
        landmark: d.landmark,
        distanceMeters: d.distanceMeters,
        createdAt: d.createdAt,
        imageUrl: d.images[0]?.url || null,
      })),
    });
  } catch (error) {
    console.error('Duplicate check error:', error);
    return NextResponse.json({ success: false, error: 'Duplicate check failed' }, { status: 500 });
  }
}
