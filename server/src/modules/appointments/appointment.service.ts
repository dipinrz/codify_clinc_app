import { In } from 'typeorm';
import { AppDataSource } from '../../config/data-source';
import { Appointment } from '../../entities/Appointment';
import { User } from '../../entities/User';
import { Payment } from '../../entities/Payment';
import { Refund } from '../../entities/Refund';
import {
  AppointmentStatus,
  BookingChannel,
  PaymentMethod,
  PaymentStatus,
  RefundReason,
  RefundStatus,
  UserRole,
} from '../../common/types/enums';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../common/errors/AppError';
import { isWithinBookingWindow, todayKey } from '../../common/utils/dates';
import { nextAppointmentCode } from '../../common/utils/codes';
import { env } from '../../config/env';
import { doctorService } from '../doctors/doctor.service';
import {
  CreateBookingInput,
  ListAppointmentsQuery,
  ManualBookingInput,
} from './appointment.schemas';

const RELATIONS = ['doctor', 'payment', 'refund'];

const UPCOMING = [AppointmentStatus.PENDING_PAYMENT, AppointmentStatus.CONFIRMED];
const PAST = [AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED, AppointmentStatus.REFUNDED];

const apptRepo = () => AppDataSource.getRepository(Appointment);

function assertBookable(date: string): void {
  if (!isWithinBookingWindow(date, env.BOOKING_WINDOW_DAYS)) {
    throw new BadRequestError(
      `Bookings are only allowed within the next ${env.BOOKING_WINDOW_DAYS} days`,
    );
  }
}

export const appointmentService = {
  /** Patient self-booking → creates a Pending Payment appointment + pending payment. */
  async createBooking(authUser: Express.AuthUser, input: CreateBookingInput) {
    assertBookable(input.date);
    const doctor = input.doctorId
      ? await doctorService.getById(input.doctorId)
      : await doctorService.getDefault();

    const patient = await AppDataSource.getRepository(User).findOne({ where: { id: authUser.id } });
    if (!patient) throw new NotFoundError('Patient account not found');

    try {
      const saved = await AppDataSource.transaction(async (manager) => {
        const code = await nextAppointmentCode(manager);
        const appt = manager.create(Appointment, {
          code,
          patientId: patient.id,
          patientName: patient.fullName,
          patientAge: patient.age ?? 30,
          patientSex: patient.sex ?? undefined,
          doctorId: doctor.id,
          date: input.date,
          slotTime: input.slotTime,
          status: AppointmentStatus.PENDING_PAYMENT,
          fee: doctor.consultationFee,
          reason: input.reason ?? 'General consultation',
          channel: BookingChannel.ONLINE,
          createdById: authUser.id,
        });
        await manager.save(appt);

        const payment = manager.create(Payment, {
          appointmentId: appt.id,
          amount: doctor.consultationFee,
          method: input.paymentMethod,
          status: PaymentStatus.PENDING,
        });
        await manager.save(payment);
        return appt.id;
      });
      return this.getByIdRaw(saved);
    } catch (err) {
      throw this.translateSlotConflict(err);
    }
  },

  /** Admin manual booking → immediately Confirmed with a recorded payment. */
  async manualBooking(authUser: Express.AuthUser, input: ManualBookingInput) {
    assertBookable(input.date);
    const doctor = input.doctorId
      ? await doctorService.getById(input.doctorId)
      : await doctorService.getDefault();

    try {
      const saved = await AppDataSource.transaction(async (manager) => {
        const code = await nextAppointmentCode(manager);
        const appt = manager.create(Appointment, {
          code,
          patientId: null,
          patientName: input.patientName,
          patientAge: input.age,
          patientSex: input.sex,
          doctorId: doctor.id,
          date: input.date,
          slotTime: input.slotTime,
          status: AppointmentStatus.CONFIRMED,
          fee: doctor.consultationFee,
          reason: input.reason ?? 'Walk-in / phone booking',
          channel: BookingChannel.MANUAL,
          createdById: authUser.id,
        });
        await manager.save(appt);

        const payment = manager.create(Payment, {
          appointmentId: appt.id,
          amount: doctor.consultationFee,
          method: input.paymentMethod ?? PaymentMethod.OFFLINE,
          status: PaymentStatus.PAID,
          transactionRef: `MANUAL-${code}`,
          paidAt: new Date(),
        });
        await manager.save(payment);
        return appt.id;
      });
      return this.getByIdRaw(saved);
    } catch (err) {
      throw this.translateSlotConflict(err);
    }
  },

  /** Role-aware listing. */
  async list(authUser: Express.AuthUser, query: ListAppointmentsQuery) {
    const qb = apptRepo()
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.doctor', 'doctor')
      .leftJoinAndSelect('a.payment', 'payment')
      .leftJoinAndSelect('a.refund', 'refund')
      .orderBy('a.date', 'ASC')
      .addOrderBy('a.slotTime', 'ASC');

    // Scope by role.
    if (authUser.role === UserRole.PATIENT) {
      qb.andWhere('a.patient_id = :pid', { pid: authUser.id });
    } else if (authUser.role === UserRole.DOCTOR) {
      if (!authUser.doctorId) throw new ForbiddenError('No doctor profile linked to this account');
      qb.andWhere('a.doctor_id = :did', { did: authUser.doctorId });
    } else if (query.doctorId) {
      qb.andWhere('a.doctor_id = :did', { did: query.doctorId });
    }

    if (query.status) qb.andWhere('a.status = :status', { status: query.status });
    if (query.date) qb.andWhere('a.date = :date', { date: query.date });
    if (query.scope === 'upcoming') qb.andWhere('a.status IN (:...st)', { st: UPCOMING });
    if (query.scope === 'past') qb.andWhere('a.status IN (:...st)', { st: PAST });

    return qb.getMany();
  },

  async getByIdRaw(id: string): Promise<Appointment> {
    const appt = await apptRepo().findOne({ where: { id }, relations: RELATIONS });
    if (!appt) throw new NotFoundError('Appointment not found');
    return appt;
  },

  /** Fetch with role-based ownership enforcement. */
  async getById(authUser: Express.AuthUser, id: string): Promise<Appointment> {
    const appt = await this.getByIdRaw(id);
    this.assertCanAccess(authUser, appt);
    return appt;
  },

  /** Cancel with refund policy. */
  async cancel(authUser: Express.AuthUser, id: string): Promise<Appointment> {
    return AppDataSource.transaction(async (manager) => {
      const appt = await manager.findOne(Appointment, { where: { id }, relations: RELATIONS });
      if (!appt) throw new NotFoundError('Appointment not found');
      this.assertCanAccess(authUser, appt);

      if ([AppointmentStatus.CANCELLED, AppointmentStatus.REFUNDED].includes(appt.status)) {
        throw new ConflictError('Appointment is already cancelled');
      }
      if (appt.status === AppointmentStatus.COMPLETED) {
        throw new ConflictError('A completed appointment cannot be cancelled');
      }

      const cancelledByPatient = authUser.role === UserRole.PATIENT;
      const isSameDay = appt.date === todayKey();
      const wasPaid = appt.payment?.status === PaymentStatus.PAID;

      // Policy: patient same-day → no refund. Patient future → 100%.
      // Clinic/doctor/admin → always 100%. Refund only when money was taken.
      let refundPct = 0;
      let reason = RefundReason.PATIENT_CANCELLED;
      if (cancelledByPatient) {
        refundPct = isSameDay ? 0 : 100;
        reason = RefundReason.PATIENT_CANCELLED;
      } else {
        refundPct = 100;
        reason = RefundReason.CLINIC_CANCELLED;
      }

      appt.status = AppointmentStatus.CANCELLED;
      await manager.save(appt);

      if (wasPaid && refundPct > 0) {
        const amount = Math.round((appt.fee * refundPct) / 100);
        const refund = manager.create(Refund, {
          appointmentId: appt.id,
          status: RefundStatus.PENDING,
          pct: refundPct,
          amount,
          reason,
        });
        await manager.save(refund);
      }

      return manager.findOneOrFail(Appointment, { where: { id }, relations: RELATIONS });
    });
  },

  // ---- helpers ----

  assertCanAccess(authUser: Express.AuthUser, appt: Appointment): void {
    if (authUser.role === UserRole.ADMIN) return;
    if (authUser.role === UserRole.PATIENT && appt.patientId === authUser.id) return;
    if (authUser.role === UserRole.DOCTOR && appt.doctorId === authUser.doctorId) return;
    throw new ForbiddenError('You cannot access this appointment');
  },

  translateSlotConflict(err: unknown): unknown {
    const code = (err as { code?: string })?.code;
    if (code === '23505') {
      return new ConflictError('That slot has just been taken. Please pick another.');
    }
    return err;
  },
};
