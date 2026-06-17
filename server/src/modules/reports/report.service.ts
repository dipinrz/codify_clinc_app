import { In } from 'typeorm';
import { AppDataSource } from '../../config/data-source';
import { Appointment } from '../../entities/Appointment';
import { Refund } from '../../entities/Refund';
import {
  AppointmentStatus,
  RefundStatus,
} from '../../common/types/enums';
import {
  bookingWindowKeys,
  describeDay,
  todayKey,
} from '../../common/utils/dates';
import { formatINR } from '../../common/utils/time';
import { env } from '../../config/env';

const apptRepo = () => AppDataSource.getRepository(Appointment);
const refundRepo = () => AppDataSource.getRepository(Refund);

const REVENUE_STATUSES = [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED];

export const reportService = {
  /** Admin dashboard: clinic-wide KPIs, revenue trend, status breakdown. */
  async adminOverview() {
    const all = await apptRepo().find();
    const today = todayKey();
    const windowKeys = bookingWindowKeys(env.BOOKING_WINDOW_DAYS);

    const revenueAppts = all.filter((a) => REVENUE_STATUSES.includes(a.status));
    const totalRevenue = revenueAppts.reduce((s, a) => s + a.fee, 0);

    const completed = all.filter((a) => a.status === AppointmentStatus.COMPLETED).length;
    const cancelled = all.filter((a) =>
      [AppointmentStatus.CANCELLED, AppointmentStatus.REFUNDED].includes(a.status),
    ).length;
    const nonCancelled = all.length - cancelled;

    const appointmentsToday = all.filter(
      (a) =>
        a.date === today &&
        ![AppointmentStatus.CANCELLED, AppointmentStatus.REFUNDED].includes(a.status),
    ).length;

    // Revenue by day across the booking window.
    const revenueByDay = windowKeys.map((key, offset) => {
      const amount = all
        .filter((a) => a.date === key && REVENUE_STATUSES.includes(a.status))
        .reduce((s, a) => s + a.fee, 0);
      return { ...describeDay(key, offset), amount, amountLabel: formatINR(amount) };
    });

    // Status breakdown (for a donut).
    const statusBreakdown = Object.values(AppointmentStatus).map((status) => ({
      status,
      count: all.filter((a) => a.status === status).length,
    }));

    const refunds = await refundRepo().find();
    const refundsPending = refunds.filter((r) => r.status !== RefundStatus.COMPLETED).length;
    const refundTotal = refunds.reduce((s, r) => s + r.amount, 0);
    const refundCompleted = refunds
      .filter((r) => r.status === RefundStatus.COMPLETED)
      .reduce((s, r) => s + r.amount, 0);

    return {
      totalAppointments: all.length,
      appointmentsToday,
      totalRevenue,
      totalRevenueLabel: formatINR(totalRevenue),
      completed,
      cancelled,
      completionRate: nonCancelled > 0 ? Math.round((completed / nonCancelled) * 100) : 0,
      cancelRate: all.length > 0 ? Math.round((cancelled / all.length) * 100) : 0,
      refundsPending,
      refundTotal,
      refundTotalLabel: formatINR(refundTotal),
      refundCompletedLabel: formatINR(refundCompleted),
      revenueByDay,
      statusBreakdown,
    };
  },

  /** Doctor dashboard: today's load and revenue. */
  async doctorOverview(doctorId: string) {
    const today = todayKey();
    const todays = await apptRepo().find({ where: { doctorId, date: today } });

    const completed = todays.filter((a) => a.status === AppointmentStatus.COMPLETED).length;
    const upcoming = todays.filter((a) => a.status === AppointmentStatus.CONFIRMED).length;
    const revenue = todays
      .filter((a) => REVENUE_STATUSES.includes(a.status))
      .reduce((s, a) => s + a.fee, 0);

    const window = await apptRepo().find({
      where: { doctorId, date: In(bookingWindowKeys(env.BOOKING_WINDOW_DAYS)) },
    });
    const schedule = bookingWindowKeys(env.BOOKING_WINDOW_DAYS).map((key, offset) => ({
      ...describeDay(key, offset),
      count: window.filter(
        (a) =>
          a.date === key &&
          ![AppointmentStatus.CANCELLED, AppointmentStatus.REFUNDED].includes(a.status),
      ).length,
    }));

    return {
      date: today,
      total: todays.length,
      completed,
      upcoming,
      revenue,
      revenueLabel: formatINR(revenue),
      schedule,
    };
  },
};
