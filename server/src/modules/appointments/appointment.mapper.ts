import { Appointment } from '../../entities/Appointment';
import { bookingWindowKeys, describeDay } from '../../common/utils/dates';
import { formatINR, formatSlotLabel } from '../../common/utils/time';
import { env } from '../../config/env';

function dayLabel(dateKey: string): ReturnType<typeof describeDay> {
  const offset = bookingWindowKeys(env.BOOKING_WINDOW_DAYS).indexOf(dateKey);
  return describeDay(dateKey, offset === -1 ? undefined : offset);
}

/** Rich, display-ready appointment view consumed by all three role UIs. */
export function toAppointmentDTO(a: Appointment) {
  const day = dayLabel(a.date);
  return {
    id: a.id,
    code: a.code,
    patientId: a.patientId,
    patientName: a.patientName,
    age: a.patientAge,
    sex: a.patientSex,
    doctorId: a.doctorId,
    doctor: a.doctor
      ? { id: a.doctor.id, name: a.doctor.name, specialization: a.doctor.specialization }
      : undefined,
    date: a.date,
    dayLabel: day.label,
    dom: day.dom,
    mon: day.mon,
    wd: day.wd,
    dateFull: `${day.wdl}, ${day.dom} ${day.mon}`,
    slotTime: a.slotTime,
    timeLabel: formatSlotLabel(a.slotTime),
    status: a.status,
    fee: a.fee,
    feeLabel: formatINR(a.fee),
    reason: a.reason,
    channel: a.channel,
    payment: a.payment
      ? { id: a.payment.id, method: a.payment.method, status: a.payment.status, amount: a.payment.amount }
      : null,
    refund: a.refund
      ? {
          id: a.refund.id,
          status: a.refund.status,
          pct: a.refund.pct,
          amount: a.refund.amount,
          amountLabel: formatINR(a.refund.amount),
          reason: a.refund.reason,
        }
      : null,
    createdAt: a.createdAt,
  };
}
