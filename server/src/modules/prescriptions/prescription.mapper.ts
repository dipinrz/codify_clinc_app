import { Prescription } from '../../entities/Prescription';

export function toPrescriptionDTO(rx: Prescription) {
  return {
    id: rx.id,
    code: rx.code,
    appointmentId: rx.appointmentId,
    doctorId: rx.doctorId,
    doctorName: rx.doctor?.name,
    patientId: rx.patientId,
    patientName: rx.patientName,
    diagnosis: rx.diagnosis,
    notes: rx.notes,
    recommendation: rx.recommendation,
    issuedDate: rx.issuedDate,
    medCount: rx.medications?.length ?? 0,
    medications: (rx.medications ?? []).map((m) => ({
      name: m.name,
      dosage: m.dosage,
      frequency: m.frequency,
      duration: m.duration,
    })),
  };
}
