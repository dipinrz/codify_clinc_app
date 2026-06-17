import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import {
  AppointmentStatus,
  BookingChannel,
  Sex,
} from '../common/types/enums';
import { User } from './User';
import { Doctor } from './Doctor';
import { Payment } from './Payment';
import { Refund } from './Refund';
import { Prescription } from './Prescription';

/**
 * Core booking record.
 *
 * Double-booking is prevented at the database level by a PARTIAL unique index
 * on (doctor_id, date, slot_time) that ignores Cancelled/Refunded rows — so a
 * freed slot can be re-booked, but two live appointments can never share one.
 * The index is created in the migration (TypeORM's `where` is honoured by pg).
 */
@Index('uq_doctor_slot_active', ['doctorId', 'date', 'slotTime'], {
  unique: true,
  where: `status NOT IN ('Cancelled', 'Refunded')`,
})
@Index(['date'])
@Entity('appointments')
export class Appointment extends BaseEntity {
  /** Human-friendly reference, e.g. "APT-2091". Unique. */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 20 })
  code: string;

  /** Registered patient account (null for walk-in / phone manual bookings). */
  @ManyToOne(() => User, (user) => user.appointments, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'patient_id' })
  patient: User | null;

  @Column({ type: 'uuid', name: 'patient_id', nullable: true })
  patientId: string | null;

  // Snapshot of patient identity at booking time (authoritative for display).
  @Column({ type: 'varchar', length: 120 })
  patientName: string;

  @Column({ type: 'int' })
  patientAge: number;

  @Column({ type: 'enum', enum: Sex })
  patientSex: Sex;

  @ManyToOne(() => Doctor, (doctor) => doctor.appointments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: Doctor;

  @Column({ type: 'uuid', name: 'doctor_id' })
  doctorId: string;

  /** Calendar date "YYYY-MM-DD" (no time component). */
  @Column({ type: 'date' })
  date: string;

  /** Slot start time "HH:mm" from the canonical slot grid. */
  @Column({ type: 'varchar', length: 5, name: 'slot_time' })
  slotTime: string;

  @Column({ type: 'enum', enum: AppointmentStatus, default: AppointmentStatus.PENDING_PAYMENT })
  status: AppointmentStatus;

  @Column({ type: 'int' })
  fee: number;

  @Column({ type: 'varchar', length: 500 })
  reason: string;

  @Column({ type: 'enum', enum: BookingChannel, default: BookingChannel.ONLINE })
  channel: BookingChannel;

  /** User id that created the record (patient self-booking, or admin). */
  @Column({ type: 'uuid', name: 'created_by_id', nullable: true })
  createdById: string | null;

  @OneToOne(() => Payment, (payment) => payment.appointment)
  payment?: Payment;

  @OneToOne(() => Refund, (refund) => refund.appointment)
  refund?: Refund | null;

  @OneToMany(() => Prescription, (rx) => rx.appointment)
  prescriptions: Prescription[];
}
