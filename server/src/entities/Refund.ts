import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { RefundReason, RefundStatus } from '../common/types/enums';
import { Appointment } from './Appointment';

@Entity('refunds')
export class Refund extends BaseEntity {
  @OneToOne(() => Appointment, (appt) => appt.refund, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'appointment_id' })
  appointment: Appointment;

  @Column({ type: 'uuid', name: 'appointment_id', unique: true })
  appointmentId: string;

  @Column({ type: 'enum', enum: RefundStatus, default: RefundStatus.PENDING })
  status: RefundStatus;

  /** Refund percentage of the fee (0 or 100 under current policy). */
  @Column({ type: 'int' })
  pct: number;

  @Column({ type: 'int' })
  amount: number;

  @Column({ type: 'enum', enum: RefundReason })
  reason: RefundReason;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date | null;
}
