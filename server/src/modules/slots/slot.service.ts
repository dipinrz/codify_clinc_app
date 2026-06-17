import { In } from 'typeorm';
import { AppDataSource } from '../../config/data-source';
import { Appointment } from '../../entities/Appointment';
import { AppointmentStatus, SLOT_TIMES } from '../../common/types/enums';
import { env } from '../../config/env';
import {
  bookingWindowKeys,
  describeDay,
  isWithinBookingWindow,
} from '../../common/utils/dates';
import { formatSlotLabel } from '../../common/utils/time';
import { BadRequestError } from '../../common/errors/AppError';
import { doctorService } from '../doctors/doctor.service';

const apptRepo = () => AppDataSource.getRepository(Appointment);

const ACTIVE_STATUSES = [
  AppointmentStatus.PENDING_PAYMENT,
  AppointmentStatus.CONFIRMED,
  AppointmentStatus.COMPLETED,
];

/** Slots occupied by live appointments for a doctor across the given dates. */
async function bookedMap(doctorId: string, dateKeys: string[]): Promise<Map<string, Set<string>>> {
  const rows = await apptRepo().find({
    where: { doctorId, date: In(dateKeys), status: In(ACTIVE_STATUSES) },
    select: ['date', 'slotTime'],
  });
  const map = new Map<string, Set<string>>();
  for (const key of dateKeys) map.set(key, new Set());
  for (const r of rows) map.get(r.date)?.add(r.slotTime);
  return map;
}

function buildDaySlots(dateKey: string, taken: Set<string>) {
  return SLOT_TIMES.map((time) => ({
    time,
    label: formatSlotLabel(time),
    available: !taken.has(time),
  }));
}

export const slotService = {
  /** Availability for the full booking window for one doctor. */
  async getWindow(doctorId?: string) {
    const doctor = doctorId ? await doctorService.getById(doctorId) : await doctorService.getDefault();
    const keys = bookingWindowKeys(env.BOOKING_WINDOW_DAYS);
    const booked = await bookedMap(doctor.id, keys);

    const days = keys.map((key, offset) => {
      const meta = describeDay(key, offset);
      const slots = buildDaySlots(key, booked.get(key) ?? new Set());
      return {
        ...meta,
        availableCount: slots.filter((s) => s.available).length,
        slots,
      };
    });

    return { doctorId: doctor.id, windowDays: env.BOOKING_WINDOW_DAYS, days };
  },

  /** Availability for a single date (must be inside the window). */
  async getDay(date: string, doctorId?: string) {
    if (!isWithinBookingWindow(date, env.BOOKING_WINDOW_DAYS)) {
      throw new BadRequestError(`Date ${date} is outside the ${env.BOOKING_WINDOW_DAYS}-day booking window`);
    }
    const doctor = doctorId ? await doctorService.getById(doctorId) : await doctorService.getDefault();
    const booked = await bookedMap(doctor.id, [date]);
    const offset = bookingWindowKeys(env.BOOKING_WINDOW_DAYS).indexOf(date);
    const slots = buildDaySlots(date, booked.get(date) ?? new Set());
    return {
      doctorId: doctor.id,
      ...describeDay(date, offset),
      availableCount: slots.filter((s) => s.available).length,
      slots,
    };
  },
};
