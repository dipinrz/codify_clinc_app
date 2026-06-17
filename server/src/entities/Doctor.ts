import { Column, Entity, Index, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { User } from './User';
import { Appointment } from './Appointment';

@Entity('doctors')
export class Doctor extends BaseEntity {
  /** The clinician's login account (a User with role=doctor). */
  @OneToOne(() => User, (user) => user.doctorProfile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column({ type: 'uuid', name: 'user_id', nullable: true })
  userId: string | null;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 160 })
  specialization: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 60 })
  registrationNo: string;

  @Column({ type: 'int' })
  consultationFee: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => Appointment, (appt) => appt.doctor)
  appointments: Appointment[];
}
