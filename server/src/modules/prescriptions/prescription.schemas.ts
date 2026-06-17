import { z } from 'zod';

const medication = z.object({
  name: z.string().trim().min(1).max(160),
  dosage: z.string().trim().min(1).max(120),
  frequency: z.string().trim().min(1).max(120),
  duration: z.string().trim().min(1).max(60),
});

export const createPrescriptionSchema = z.object({
  appointmentId: z.string().uuid(),
  diagnosis: z.string().trim().min(1).max(200),
  notes: z.string().trim().max(4000).optional().default(''),
  recommendation: z.string().trim().max(4000).optional().default(''),
  medications: z.array(medication).min(1, 'Add at least one medication'),
});

export const idParam = z.object({ id: z.string().uuid() });

export type CreatePrescriptionInput = z.infer<typeof createPrescriptionSchema>;
