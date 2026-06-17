import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { Appointment } from './Appointment';
import { Doctor } from './Doctor';
import { User } from './User';
import { Medication } from './Medication';

@Entity('prescriptions')
export class Prescription extends BaseEntity {
  /** Human-friendly reference, e.g. "RX-1010". Unique. */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 20 })
  code: string;

  @ManyToOne(() => Appointment, (appt) => appt.prescriptions, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'appointment_id' })
  appointment: Appointment | null;

  @Column({ type: 'uuid', name: 'appointment_id', nullable: true })
  appointmentId: string | null;

  @ManyToOne(() => Doctor, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: Doctor;

  @Column({ type: 'uuid', name: 'doctor_id' })
  doctorId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'patient_id' })
  patient: User | null;

  @Column({ type: 'uuid', name: 'patient_id', nullable: true })
  patientId: string | null;

  @Column({ type: 'varchar', length: 120 })
  patientName: string;

  @Column({ type: 'varchar', length: 200 })
  diagnosis: string;

  @Column({ type: 'text', default: '' })
  notes: string;

  @Column({ type: 'text', default: '' })
  recommendation: string;

  @Column({ type: 'date' })
  issuedDate: string;

  @OneToMany(() => Medication, (med) => med.prescription, { cascade: true, eager: true })
  medications: Medication[];
}
