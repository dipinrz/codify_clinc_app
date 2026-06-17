import { z } from 'zod';
import {
  AppointmentStatus,
  PaymentMethod,
  Sex,
  SLOT_TIMES,
} from '../../common/types/enums';

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD');
const slot = z.enum(SLOT_TIMES);

/** Patient self-booking. The patient identity comes from the auth token. */
export const createBookingSchema = z.object({
  doctorId: z.string().uuid().optional(),
  date: dateKey,
  slotTime: slot,
  reason: z.string().trim().min(1).max(500).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.CARD),
});

/** Admin manual booking (walk-in / phone). Captures patient details inline. */
export const manualBookingSchema = z.object({
  doctorId: z.string().uuid().optional(),
  patientName: z.string().trim().min(2).max(120),
  phone: z.string().min(7).max(20).optional(),
  age: z.coerce.number().int().min(0).max(120).default(30),
  sex: z.nativeEnum(Sex).default(Sex.MALE),
  date: dateKey,
  slotTime: slot,
  reason: z.string().trim().min(1).max(500).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.OFFLINE),
});

export const listAppointmentsQuery = z.object({
  status: z.nativeEnum(AppointmentStatus).optional(),
  date: dateKey.optional(),
  doctorId: z.string().uuid().optional(),
  scope: z.enum(['upcoming', 'past', 'all']).default('all'),
});

export const idParam = z.object({ id: z.string().uuid() });

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type ManualBookingInput = z.infer<typeof manualBookingSchema>;
export type ListAppointmentsQuery = z.infer<typeof listAppointmentsQuery>;
