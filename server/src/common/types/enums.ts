export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor',
  ADMIN = 'admin',
}

export enum Sex {
  MALE = 'M',
  FEMALE = 'F',
}

export enum AppointmentStatus {
  PENDING_PAYMENT = 'Pending Payment',
  CONFIRMED = 'Confirmed',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
  REFUNDED = 'Refunded',
}

export enum BookingChannel {
  ONLINE = 'online',
  MANUAL = 'manual',
}

export enum PaymentMethod {
  CARD = 'card',
  UPI = 'upi',
  NETBANKING = 'netbanking',
  OFFLINE = 'offline',
}

export enum PaymentStatus {
  PENDING = 'Pending',
  PAID = 'Paid',
  FAILED = 'Failed',
  REFUNDED = 'Refunded',
}

export enum RefundStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  COMPLETED = 'Completed',
}

export enum RefundReason {
  PATIENT_CANCELLED = 'patient_cancelled',
  CLINIC_CANCELLED = 'clinic_cancelled',
}

/** Canonical clinic slot grid (24h "HH:mm"). */
export const SLOT_TIMES = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
] as const;

export type SlotTime = (typeof SLOT_TIMES)[number];
