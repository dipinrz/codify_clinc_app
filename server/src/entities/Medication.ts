import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { Prescription } from './Prescription';

@Entity('medications')
export class Medication extends BaseEntity {
  @ManyToOne(() => Prescription, (rx) => rx.medications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'prescription_id' })
  prescription: Prescription;

  @Column({ type: 'uuid', name: 'prescription_id' })
  prescriptionId: string;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'varchar', length: 120 })
  dosage: string;

  @Column({ type: 'varchar', length: 120 })
  frequency: string;

  @Column({ type: 'varchar', length: 60 })
  duration: string;
}
