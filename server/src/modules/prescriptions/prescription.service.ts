import { AppDataSource } from '../../config/data-source';
import { Prescription } from '../../entities/Prescription';
import { Medication } from '../../entities/Medication';
import { Appointment } from '../../entities/Appointment';
import { AppointmentStatus, UserRole } from '../../common/types/enums';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../common/errors/AppError';
import { nextPrescriptionCode } from '../../common/utils/codes';
import { todayKey } from '../../common/utils/dates';
import { CreatePrescriptionInput } from './prescription.schemas';

const rxRepo = () => AppDataSource.getRepository(Prescription);

export const prescriptionService = {
  /**
   * Doctor issues a prescription for one of their appointments. This also
   * marks the appointment Completed — the two happen atomically.
   */
  async create(authUser: Express.AuthUser, input: CreatePrescriptionInput) {
    if (authUser.role !== UserRole.DOCTOR || !authUser.doctorId) {
      throw new ForbiddenError('Only the consulting doctor can issue a prescription');
    }

    const id = await AppDataSource.transaction(async (manager) => {
      const appt = await manager.findOne(Appointment, { where: { id: input.appointmentId } });
      if (!appt) throw new NotFoundError('Appointment not found');
      if (appt.doctorId !== authUser.doctorId) {
        throw new ForbiddenError('This appointment belongs to another doctor');
      }
      if (appt.status === AppointmentStatus.CANCELLED || appt.status === AppointmentStatus.REFUNDED) {
        throw new ConflictError('Cannot prescribe for a cancelled appointment');
      }

      const code = await nextPrescriptionCode(manager);
      const rx = manager.create(Prescription, {
        code,
        appointmentId: appt.id,
        doctorId: authUser.doctorId!,
        patientId: appt.patientId,
        patientName: appt.patientName,
        diagnosis: input.diagnosis,
        notes: input.notes ?? '',
        recommendation: input.recommendation ?? '',
        issuedDate: todayKey(),
        medications: input.medications.map((m) =>
          manager.create(Medication, {
            name: m.name,
            dosage: m.dosage,
            frequency: m.frequency,
            duration: m.duration,
          }),
        ),
      });
      await manager.save(rx);

      appt.status = AppointmentStatus.COMPLETED;
      await manager.save(appt);
      return rx.id;
    });

    return this.getByIdRaw(id);
  },

  async getByIdRaw(id: string): Promise<Prescription> {
    const rx = await rxRepo().findOne({ where: { id }, relations: ['doctor', 'medications'] });
    if (!rx) throw new NotFoundError('Prescription not found');
    return rx;
  },

  async getById(authUser: Express.AuthUser, id: string): Promise<Prescription> {
    const rx = await this.getByIdRaw(id);
    if (authUser.role === UserRole.ADMIN) return rx;
    if (authUser.role === UserRole.PATIENT && rx.patientId === authUser.id) return rx;
    if (authUser.role === UserRole.DOCTOR && rx.doctorId === authUser.doctorId) return rx;
    throw new ForbiddenError('You cannot access this prescription');
  },

  /** Role-aware listing of prescriptions. */
  async list(authUser: Express.AuthUser) {
    const qb = rxRepo()
      .createQueryBuilder('rx')
      .leftJoinAndSelect('rx.doctor', 'doctor')
      .leftJoinAndSelect('rx.medications', 'med')
      .orderBy('rx.issuedDate', 'DESC')
      .addOrderBy('rx.createdAt', 'DESC');

    if (authUser.role === UserRole.PATIENT) {
      qb.where('rx.patient_id = :pid', { pid: authUser.id });
    } else if (authUser.role === UserRole.DOCTOR) {
      qb.where('rx.doctor_id = :did', { did: authUser.doctorId });
    }
    return qb.getMany();
  },
};
