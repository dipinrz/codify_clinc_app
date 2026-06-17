import { AppDataSource } from '../../config/data-source';
import { Doctor } from '../../entities/Doctor';
import { NotFoundError } from '../../common/errors/AppError';

const repo = () => AppDataSource.getRepository(Doctor);

export const doctorService = {
  async list() {
    return repo().find({ where: { isActive: true }, order: { name: 'ASC' } });
  },

  async getById(id: string): Promise<Doctor> {
    const doctor = await repo().findOne({ where: { id } });
    if (!doctor) throw new NotFoundError('Doctor not found');
    return doctor;
  },

  /** Resolves the single default doctor when an appointment omits doctorId. */
  async getDefault(): Promise<Doctor> {
    const doctor = await repo().findOne({ where: { isActive: true }, order: { createdAt: 'ASC' } });
    if (!doctor) throw new NotFoundError('No active doctor is configured');
    return doctor;
  },
};
