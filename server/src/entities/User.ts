import { Column, Entity, Index, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { Sex, UserRole } from '../common/types/enums';
import { Appointment } from './Appointment';
import { Doctor } from './Doctor';

@Entity('users')
export class User extends BaseEntity {
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255 })
  email: string;

  /** Never serialised — see toJSON / class-transformer-free manual mapping. */
  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'varchar', length: 120 })
  fullName: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.PATIENT })
  role: UserRole;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'int', nullable: true })
  age: number | null;

  @Column({ type: 'enum', enum: Sex, nullable: true })
  sex: Sex | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToOne(() => Doctor, (doctor) => doctor.user)
  doctorProfile?: Doctor;

  @OneToMany(() => Appointment, (appt) => appt.patient)
  appointments: Appointment[];
}
