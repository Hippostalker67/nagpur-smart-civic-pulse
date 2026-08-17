import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['CITIZEN', 'ADMIN']).default('CITIZEN'),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const complaintSubmitSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(150, 'Title too long'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().optional(),
  area: z.string().min(2, 'Area or zone is required'),
  wardNumber: z.string().optional(),
  landmark: z.string().optional(),
  address: z.string().optional(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
});

export const statusUpdateSchema = z.object({
  status: z.enum(['SUBMITTED', 'AI_ANALYZED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']),
  note: z.string().optional(),
  departmentId: z.string().optional(),
});

export const adminNoteSchema = z.object({
  content: z.string().min(2, 'Note content required'),
  isInternal: z.boolean().default(true),
});

export const duplicateCheckSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  category: z.string().optional(),
  radiusMeters: z.number().default(300),
});
