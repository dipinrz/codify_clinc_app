import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { PaymentMethod, PaymentStatus } from '../common/types/enums';
import { Appointment } from './Appointment';

/** Simulated payment record (no real gateway integration). */
@Entity('payments')
export class Payment extends BaseEntity {
  @OneToOne(() => Appointment, (appt) => appt.payment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'appointment_id' })
  appointment: Appointment;

  @Column({ type: 'uuid', name: 'appointment_id', unique: true })
  appointmentId: string;

  @Column({ type: 'int' })
  amount: number;

  @Column({ type: 'enum', enum: PaymentMethod })
  method: PaymentMethod;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  /** Simulated gateway transaction reference. */
  @Column({ type: 'varchar', length: 60, nullable: true })
  transactionRef: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  paidAt: Date | null;
}
