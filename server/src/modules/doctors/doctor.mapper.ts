import { Doctor } from '../../entities/Doctor';

export function toDoctorDTO(doctor: Doctor) {
  return {
    id: doctor.id,
    name: doctor.name,
    specialization: doctor.specialization,
    registrationNo: doctor.registrationNo,
    consultationFee: doctor.consultationFee,
    isActive: doctor.isActive,
  };
}
