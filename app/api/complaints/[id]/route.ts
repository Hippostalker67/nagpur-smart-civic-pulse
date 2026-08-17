import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAuth } from '@/lib/auth/middleware';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const idParam = params.id;

    const complaint = await prisma.complaint.findFirst({
      where: {
        OR: [
          { id: idParam },
          { trackingNumber: idParam },
          { trackingNumber: idParam.toUpperCase() },
        ],
      },
      include: {
        images: true,
        aiAnalysis: true,
        department: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
          include: {
            changedByUser: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },
        adminNotes: {
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },
      },
    });

    if (!complaint) {
      return NextResponse.json(
        { success: false, error: `Complaint with reference '${idParam}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      complaint,
    });
  } catch (error) {
    console.error('Error fetching complaint:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve complaint' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { errorResponse, user } = requireAuth(req, ['ADMIN']);
    if (errorResponse) return errorResponse;

    const idParam = params.id;
    const body = await req.json();

    const existing = await prisma.complaint.findFirst({
      where: {
        OR: [{ id: idParam }, { trackingNumber: idParam }],
      },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Complaint not found' }, { status: 404 });
    }

    const { departmentId, priorityScore, category, urgency, landmark, area } = body;

    const updated = await prisma.complaint.update({
      where: { id: existing.id },
      data: {
        ...(departmentId !== undefined ? { departmentId } : {}),
        ...(priorityScore !== undefined ? { priorityScore: Number(priorityScore) } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(urgency !== undefined ? { urgency } : {}),
        ...(landmark !== undefined ? { landmark } : {}),
        ...(area !== undefined ? { area } : {}),
      },
      include: {
        department: true,
        aiAnalysis: true,
        images: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Complaint updated successfully',
      complaint: updated,
    });
  } catch (error) {
    console.error('Update complaint error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update complaint' }, { status: 500 });
  }
}
