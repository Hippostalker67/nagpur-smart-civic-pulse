import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAuth } from '@/lib/auth/middleware';
import { statusUpdateSchema } from '@/lib/validation/complaintSchema';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Admin or authenticated user (admin check)
    const { errorResponse, user } = requireAuth(req, ['ADMIN']);
    if (errorResponse) return errorResponse;

    const idParam = params.id;
    const body = await req.json();

    const validated = statusUpdateSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0]?.message || 'Invalid status data' },
        { status: 400 }
      );
    }

    const { status, note, departmentId } = validated.data;

    const complaint = await prisma.complaint.findFirst({
      where: {
        OR: [{ id: idParam }, { trackingNumber: idParam }],
      },
    });

    if (!complaint) {
      return NextResponse.json({ success: false, error: 'Complaint not found' }, { status: 404 });
    }

    // 1. Update Complaint record
    const updated = await prisma.complaint.update({
      where: { id: complaint.id },
      data: {
        status,
        ...(departmentId ? { departmentId } : {}),
      },
    });

    // 2. Add Status History record
    const statusEntry = await prisma.complaintStatusHistory.create({
      data: {
        complaintId: complaint.id,
        status,
        changedByUserId: user?.userId,
        note: note || `Status transitioned to ${status} by Municipal Operations Officer.`,
      },
      include: {
        changedByUser: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    });

    // 3. If an explicit note was provided, also save an Admin Note if requested
    if (note && note.trim().length > 3) {
      await prisma.adminNote.create({
        data: {
          complaintId: complaint.id,
          authorId: user!.userId,
          content: note,
          isInternal: false,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Status updated to '${status}' successfully.`,
      complaint: updated,
      statusHistory: statusEntry,
    });
  } catch (error) {
    console.error('Status transition error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update status' },
      { status: 500 }
    );
  }
}
