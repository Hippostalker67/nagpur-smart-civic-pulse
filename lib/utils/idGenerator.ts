import prisma from '@/lib/db/prisma';

/**
 * Generates a unique tracking number in the format: NGP-YYYY-XXXXXX
 * e.g., NGP-2026-000123
 */
export async function generateTrackingNumber(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const prefix = `NGP-${currentYear}-`;

  // Count total existing complaints for sequence number
  const count = await prisma.complaint.count();
  const sequence = (count + 1).toString().padStart(6, '0');

  // Verify uniqueness (in case of race condition or deletions)
  let candidate = `${prefix}${sequence}`;
  let exists = await prisma.complaint.findUnique({
    where: { trackingNumber: candidate },
  });

  if (exists) {
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    candidate = `${prefix}${randomSuffix}`;
  }

  return candidate;
}
