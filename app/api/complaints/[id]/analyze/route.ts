import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { classifyCivicComplaint, DEPARTMENT_MAPPINGS, CivicCategory } from '@/lib/ai/classifier';
import { calculateSmartPriorityScore } from '@/lib/utils/priority';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const idParam = params.id;

    const complaint = await prisma.complaint.findFirst({
      where: {
        OR: [{ id: idParam }, { trackingNumber: idParam }],
      },
      include: {
        images: true,
        aiAnalysis: true,
      },
    });

    if (!complaint) {
      return NextResponse.json({ success: false, error: 'Complaint not found' }, { status: 404 });
    }

    // Run AI Classifier
    const aiResult = await classifyCivicComplaint({
      title: complaint.title,
      description: complaint.description,
      area: complaint.area,
      landmark: complaint.landmark || undefined,
      hasImage: complaint.images.length > 0,
    });

    const newPriority = calculateSmartPriorityScore(
      aiResult.severityScore,
      aiResult.urgency,
      0
    );

    // Update or create AIAnalysis record
    let analysis;
    if (complaint.aiAnalysis) {
      analysis = await prisma.aIAnalysis.update({
        where: { id: complaint.aiAnalysis.id },
        data: {
          category: aiResult.category,
          urgency: aiResult.urgency,
          severityScore: aiResult.severityScore,
          departmentSuggested: aiResult.department,
          reason: aiResult.reason,
          modelUsed: aiResult.modelUsed,
          confidence: aiResult.confidence,
          rawResponse: aiResult.rawResponse || null,
        },
      });
    } else {
      analysis = await prisma.aIAnalysis.create({
        data: {
          complaintId: complaint.id,
          category: aiResult.category,
          urgency: aiResult.urgency,
          severityScore: aiResult.severityScore,
          departmentSuggested: aiResult.department,
          reason: aiResult.reason,
          modelUsed: aiResult.modelUsed,
          confidence: aiResult.confidence,
          rawResponse: aiResult.rawResponse || null,
        },
      });
    }

    // Find department
    const department = await prisma.department.findFirst({
      where: {
        OR: [
          { name: aiResult.department },
          { name: DEPARTMENT_MAPPINGS[aiResult.category as CivicCategory] },
        ],
      },
    });

    // Update complaint record
    const updatedComplaint = await prisma.complaint.update({
      where: { id: complaint.id },
      data: {
        category: aiResult.category,
        urgency: aiResult.urgency,
        severityScore: aiResult.severityScore,
        priorityScore: newPriority,
        ...(department ? { departmentId: department.id } : {}),
      },
      include: {
        aiAnalysis: true,
        department: true,
        images: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'AI re-analysis completed',
      aiAnalysis: analysis,
      complaint: updatedComplaint,
    });
  } catch (error) {
    console.error('AI re-analyze error:', error);
    return NextResponse.json({ success: false, error: 'Failed to run AI analysis' }, { status: 500 });
  }
}
