import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { getUserFromRequest } from '@/lib/auth/middleware';
import { classifyCivicComplaint, DEPARTMENT_MAPPINGS, CivicCategory } from '@/lib/ai/classifier';
import { generateTrackingNumber } from '@/lib/utils/idGenerator';
import { calculateSmartPriorityScore } from '@/lib/utils/priority';
import { complaintSubmitSchema } from '@/lib/validation/complaintSchema';
import storage from '@/lib/storage/storage';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const urgency = searchParams.get('urgency');
    const status = searchParams.get('status');
    const area = searchParams.get('area');
    const userId = searchParams.get('userId');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'priority'; // 'priority' | 'date'
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const where: any = {};

    if (category && category !== 'ALL') {
      where.category = category;
    }
    if (urgency && urgency !== 'ALL') {
      where.urgency = urgency;
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (area && area !== 'ALL') {
      where.area = { contains: area, mode: 'insensitive' };
    }
    if (userId) {
      where.userId = userId;
    }
    if (search) {
      where.OR = [
        { trackingNumber: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { area: { contains: search, mode: 'insensitive' } },
        { landmark: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = [];
    if (sortBy === 'priority') {
      orderBy.push({ priorityScore: 'desc' });
      orderBy.push({ createdAt: 'desc' });
    } else {
      orderBy.push({ createdAt: 'desc' });
    }

    const complaints = await prisma.complaint.findMany({
      where,
      orderBy,
      take: limit,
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
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return NextResponse.json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error('Fetch complaints error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch complaints' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userPayload = getUserFromRequest(req);
    const body = await req.json();

    const validated = complaintSubmitSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0]?.message || 'Invalid complaint data' },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      area,
      wardNumber,
      landmark,
      address,
      latitude,
      longitude,
      imageUrl,
    } = validated.data;

    // Resolve valid userId in the current database
    let resolvedUserId: string | null = null;

    if (userPayload?.userId || userPayload?.email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            ...(userPayload.userId ? [{ id: userPayload.userId }] : []),
            ...(userPayload.email ? [{ email: userPayload.email }] : []),
          ],
        },
      });
      if (existingUser) {
        resolvedUserId = existingUser.id;
      }
    }

    if (!resolvedUserId) {
      let defaultCitizen = await prisma.user.findFirst({
        where: { role: 'CITIZEN' },
      });
      if (!defaultCitizen) {
        defaultCitizen = await prisma.user.create({
          data: {
            name: 'Nagpur Citizen',
            email: 'citizen@nagpur.in',
            passwordHash: 'demo',
            role: 'CITIZEN',
          },
        });
      }
      resolvedUserId = defaultCitizen.id;
    }

    // Generate unique tracking number e.g. NGP-2026-000109
    const trackingNumber = await generateTrackingNumber();

    // Convert Base64 image to local disk file if raw data URL was sent
    let finalImageUrl = imageUrl;
    if (imageUrl && imageUrl.startsWith('data:image')) {
      try {
        const matches = imageUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const mimeType = matches[1];
          const base64Data = matches[2];
          const buffer = Buffer.from(base64Data, 'base64');
          const stored = await storage.saveFile(buffer, `evidence_${trackingNumber}.jpg`, mimeType);
          finalImageUrl = stored.url;
        }
      } catch (uploadErr) {
        console.warn('Could not save base64 image to disk, falling back:', uploadErr);
      }
    }

    // Run AI Classification through LM Studio or Smart Heuristic Fallback
    const aiResult = await classifyCivicComplaint({
      title,
      description,
      area,
      landmark,
      hasImage: !!finalImageUrl,
    });

    // Calculate smart priority score
    const priorityScore = calculateSmartPriorityScore(
      aiResult.severityScore,
      aiResult.urgency,
      0
    );

    // Find or associate responsible Department
    let department = await prisma.department.findFirst({
      where: {
        OR: [
          { name: aiResult.department },
          { name: DEPARTMENT_MAPPINGS[aiResult.category as CivicCategory] },
        ],
      },
    });

    if (!department) {
      department = await prisma.department.findFirst({
        where: { code: 'GEN_GRIEVANCE' },
      });
    }

    // Persist complaint in database
    const newComplaint = await prisma.complaint.create({
      data: {
        trackingNumber,
        title,
        description,
        category: aiResult.category,
        urgency: aiResult.urgency,
        severityScore: aiResult.severityScore,
        priorityScore,
        status: 'AI_ANALYZED', // Automatically progresses to AI_ANALYZED once classified
        latitude: latitude || null,
        longitude: longitude || null,
        area,
        wardNumber: wardNumber || null,
        landmark: landmark || null,
        address: address || null,
        userId: resolvedUserId,
        departmentId: department ? department.id : null,
        images: finalImageUrl
          ? {
              create: {
                url: finalImageUrl,
                filename: `img_${trackingNumber}.jpg`,
                size: 250000,
                mimeType: 'image/jpeg',
              },
            }
          : undefined,
        aiAnalysis: {
          create: {
            category: aiResult.category,
            urgency: aiResult.urgency,
            severityScore: aiResult.severityScore,
            departmentSuggested: aiResult.department,
            reason: aiResult.reason,
            modelUsed: aiResult.modelUsed,
            confidence: aiResult.confidence,
            rawResponse: aiResult.rawResponse || null,
          },
        },
        statusHistory: {
          create: [
            {
              status: 'SUBMITTED',
              note: 'Civic grievance registered by citizen with location and evidence.',
            },
            {
              status: 'AI_ANALYZED',
              note: `AI Analysis completed via ${aiResult.modelUsed}: Rated ${aiResult.urgency} urgency (Severity: ${aiResult.severityScore}/100). Assigned to ${department?.name || 'Department'}.`,
            },
          ],
        },
      },
      include: {
        images: true,
        aiAnalysis: true,
        department: true,
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Complaint submitted and AI-analyzed successfully!',
      complaint: newComplaint,
      aiAnalysis: {
        ...aiResult,
        departmentSuggested: aiResult.department,
      },
    });
  } catch (error) {
    console.error('Complaint submission error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit grievance due to server error' },
      { status: 500 }
    );
  }
}
