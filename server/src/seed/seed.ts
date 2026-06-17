import 'reflect-metadata';
import 'dotenv/config';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { Doctor } from '../entities/Doctor';
import { Appointment } from '../entities/Appointment';
import { Payment } from '../entities/Payment';
import { Refund } from '../entities/Refund';
import { Prescription } from '../entities/Prescription';
import { Medication } from '../entities/Medication';
import {
  AppointmentStatus,
  BookingChannel,
  PaymentMethod,
  PaymentStatus,
  RefundReason,
  RefundStatus,
  Sex,
  UserRole,
} from '../common/types/enums';
import { hashPassword } from '../common/utils/password';

function addDays(base: Date, n: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

async function connectWithRetry(retries = 5, delayMs = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      await AppDataSource.initialize();
      return;
    } catch (err) {
      if (i === retries) throw err;
      console.log(`⏳  DB connect attempt ${i}/${retries} failed, retrying in ${delayMs / 1000}s…`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function run() {
  await connectWithRetry();
  const em = AppDataSource.manager;

  // ── clear existing data (order matters for FK constraints) ──────────────────
  await em.query(`TRUNCATE medications, prescriptions, refunds, payments, appointments, doctors, users RESTART IDENTITY CASCADE`);
  await em.query(`ALTER SEQUENCE appointment_code_seq RESTART WITH 2000`);
  await em.query(`ALTER SEQUENCE prescription_code_seq RESTART WITH 1000`);

  // ── users ───────────────────────────────────────────────────────────────────
  const adminUser = em.create(User, {
    email: 'admin@clinic.com',
    passwordHash: await hashPassword('Admin@123'),
    fullName: 'Admin User',
    role: UserRole.ADMIN,
    isActive: true,
  });

  const doctorUser = em.create(User, {
    email: 'doctor@clinic.com',
    passwordHash: await hashPassword('Doctor@123'),
    fullName: 'Dr. Anita Rao',
    role: UserRole.DOCTOR,
    isActive: true,
  });

  const patientUser = em.create(User, {
    email: 'patient@clinic.com',
    passwordHash: await hashPassword('Patient@123'),
    fullName: 'Aditya Verma',
    role: UserRole.PATIENT,
    age: 32,
    sex: Sex.MALE,
    phone: '9876543210',
    isActive: true,
  });

  await em.save([adminUser, doctorUser, patientUser]);

  // ── doctor profile ──────────────────────────────────────────────────────────
  const doctor = em.create(Doctor, {
    userId: doctorUser.id,
    name: 'Dr. Anita Rao',
    specialization: 'General Physician & Internal Med.',
    registrationNo: 'KMC 48217',
    consultationFee: 800,
    isActive: true,
  });
  await em.save(doctor);

  // ── date helpers ────────────────────────────────────────────────────────────
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = (n: number) => addDays(today, n);

  type ApptSeed = {
    code: string; patientId: string | null; patientName: string; patientAge: number;
    patientSex: Sex; date: string; slotTime: string; status: AppointmentStatus;
    reason: string; channel: BookingChannel; payMethod?: PaymentMethod;
    payStatus?: PaymentStatus; refundPct?: number; refundStatus?: RefundStatus;
    refundReason?: RefundReason;
  };

  const appts: ApptSeed[] = [
    // ── today ──
    {
      code: 'APT-2041', patientId: null, patientName: 'Rohan Mehta', patientAge: 34, patientSex: Sex.MALE,
      date: d(0), slotTime: '09:00', status: AppointmentStatus.COMPLETED, reason: 'Fever & body ache',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.PAID,
    },
    {
      code: 'APT-2042', patientId: null, patientName: 'Priya Nair', patientAge: 29, patientSex: Sex.FEMALE,
      date: d(0), slotTime: '09:30', status: AppointmentStatus.COMPLETED, reason: 'Migraine review',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.UPI, payStatus: PaymentStatus.PAID,
    },
    {
      code: 'APT-2043', patientId: null, patientName: 'Sanjay Gupta', patientAge: 58, patientSex: Sex.MALE,
      date: d(0), slotTime: '11:00', status: AppointmentStatus.CONFIRMED, reason: 'Hypertension follow-up',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.PAID,
    },
    {
      code: 'APT-2044', patientId: null, patientName: 'Meera Iyer', patientAge: 41, patientSex: Sex.FEMALE,
      date: d(0), slotTime: '12:00', status: AppointmentStatus.CONFIRMED, reason: 'Skin allergy',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.NETBANKING, payStatus: PaymentStatus.PAID,
    },
    {
      code: 'APT-2045', patientId: null, patientName: 'Vikram Singh', patientAge: 47, patientSex: Sex.MALE,
      date: d(0), slotTime: '16:30', status: AppointmentStatus.CONFIRMED, reason: 'Diabetes check',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.UPI, payStatus: PaymentStatus.PAID,
    },
    // ── tomorrow ──
    {
      code: 'APT-2051', patientId: null, patientName: 'Kavya Reddy', patientAge: 26, patientSex: Sex.FEMALE,
      date: d(1), slotTime: '09:30', status: AppointmentStatus.CONFIRMED, reason: 'General checkup',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.PAID,
    },
    {
      code: 'APT-2052', patientId: null, patientName: 'Arjun Sharma', patientAge: 38, patientSex: Sex.MALE,
      date: d(1), slotTime: '10:30', status: AppointmentStatus.CONFIRMED, reason: 'Back pain',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.UPI, payStatus: PaymentStatus.PAID,
    },
    {
      code: 'APT-2053', patientId: null, patientName: 'Ananya Das', patientAge: 31, patientSex: Sex.FEMALE,
      date: d(1), slotTime: '17:00', status: AppointmentStatus.PENDING_PAYMENT, reason: 'Cough & cold',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.PENDING,
    },
    // ── day 2 ──
    {
      code: 'APT-2088', patientId: patientUser.id, patientName: patientUser.fullName, patientAge: 32, patientSex: Sex.MALE,
      date: d(2), slotTime: '10:30', status: AppointmentStatus.CONFIRMED, reason: 'Follow-up consultation',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.PAID,
    },
    {
      code: 'APT-2061', patientId: null, patientName: 'Nikhil Rao', patientAge: 44, patientSex: Sex.MALE,
      date: d(2), slotTime: '11:30', status: AppointmentStatus.CONFIRMED, reason: 'Throat infection',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.PAID,
    },
    // ── day 3 ──
    {
      code: 'APT-2072', patientId: null, patientName: 'Karan Malhotra', patientAge: 36, patientSex: Sex.MALE,
      date: d(3), slotTime: '09:00', status: AppointmentStatus.CANCELLED, reason: 'Routine consult',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.REFUNDED,
      refundPct: 100, refundStatus: RefundStatus.PROCESSING, refundReason: RefundReason.PATIENT_CANCELLED,
    },
    {
      code: 'APT-2071', patientId: null, patientName: 'Sneha Pillai', patientAge: 52, patientSex: Sex.FEMALE,
      date: d(3), slotTime: '16:00', status: AppointmentStatus.CONFIRMED, reason: 'Thyroid review',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.UPI, payStatus: PaymentStatus.PAID,
    },
    // ── day 4 ──
    {
      code: 'APT-2081', patientId: null, patientName: 'Divya Menon', patientAge: 28, patientSex: Sex.FEMALE,
      date: d(4), slotTime: '12:30', status: AppointmentStatus.CONFIRMED, reason: 'Anxiety consultation',
      channel: BookingChannel.ONLINE, payMethod: PaymentMethod.CARD, payStatus: PaymentStatus.PAID,
    },
  ];

  const savedAppts: Appointment[] = [];
  for (const a of appts) {
    const appt = em.create(Appointment, {
      code: a.code,
      patientId: a.patientId,
      patientName: a.patientName,
      patientAge: a.patientAge,
      patientSex: a.patientSex,
      doctorId: doctor.id,
      date: a.date,
      slotTime: a.slotTime,
      status: a.status,
      fee: doctor.consultationFee,
      reason: a.reason,
      channel: a.channel,
      createdById: a.patientId ?? adminUser.id,
    });
    const saved = await em.save(appt);
    savedAppts.push(saved);

    if (a.payMethod) {
      const pay = em.create(Payment, {
        appointmentId: saved.id,
        amount: doctor.consultationFee,
        method: a.payMethod,
        status: a.payStatus ?? PaymentStatus.PENDING,
        transactionRef: a.payStatus === PaymentStatus.PAID ? `SIM-${a.code}` : null,
        paidAt: a.payStatus === PaymentStatus.PAID ? new Date() : null,
      });
      await em.save(pay);
    }

    if (a.refundPct !== undefined) {
      const ref = em.create(Refund, {
        appointmentId: saved.id,
        status: a.refundStatus ?? RefundStatus.PENDING,
        pct: a.refundPct,
        amount: Math.round((doctor.consultationFee * a.refundPct) / 100),
        reason: a.refundReason ?? RefundReason.PATIENT_CANCELLED,
      });
      await em.save(ref);
    }
  }

  // ── prescription for Rohan Mehta's completed appointment ───────────────────
  const rohanAppt = savedAppts.find((a) => a.code === 'APT-2041')!;
  const rxRohan = em.create(Prescription, {
    code: 'RX-1009',
    appointmentId: rohanAppt.id,
    doctorId: doctor.id,
    patientId: null,
    patientName: 'Rohan Mehta',
    diagnosis: 'Acute Pharyngitis',
    notes: 'Patient presented with sore throat and mild fever (38.1°C) for 2 days. Throat congested, no exudate. Advised rest, warm fluids and salt-water gargles.',
    recommendation: 'Avoid cold beverages. Review after 5 days if symptoms persist.',
    issuedDate: d(0),
  });
  const savedRxRohan = await em.save(rxRohan);
  await em.save([
    em.create(Medication, { prescriptionId: savedRxRohan.id, name: 'Azithromycin 500mg', dosage: '1 tablet', frequency: 'Once daily', duration: '3 days' }),
    em.create(Medication, { prescriptionId: savedRxRohan.id, name: 'Paracetamol 650mg', dosage: '1 tablet', frequency: 'If fever > 100°F', duration: 'SOS' }),
    em.create(Medication, { prescriptionId: savedRxRohan.id, name: 'Betadine gargle', dosage: '2 caps in water', frequency: 'Twice daily', duration: '5 days' }),
  ]);

  // ── historical prescriptions for the patient user ──────────────────────────
  const rx1 = em.create(Prescription, {
    code: 'RX-0992',
    appointmentId: null,
    doctorId: doctor.id,
    patientId: patientUser.id,
    patientName: patientUser.fullName,
    diagnosis: 'Seasonal Allergic Rhinitis',
    notes: 'Recurrent sneezing, nasal congestion and watery eyes, worse in mornings. No signs of sinus infection. Likely allergic trigger (dust).',
    recommendation: 'Use a dust mask while cleaning. Steam inhalation at night. Follow up if breathlessness develops.',
    issuedDate: '2026-05-12',
  });
  const savedRx1 = await em.save(rx1);
  await em.save([
    em.create(Medication, { prescriptionId: savedRx1.id, name: 'Levocetirizine 5mg', dosage: '1 tablet', frequency: 'At bedtime', duration: '10 days' }),
    em.create(Medication, { prescriptionId: savedRx1.id, name: 'Fluticasone nasal spray', dosage: '1 spray each nostril', frequency: 'Twice daily', duration: '14 days' }),
  ]);

  const rx2 = em.create(Prescription, {
    code: 'RX-0961',
    appointmentId: null,
    doctorId: doctor.id,
    patientId: patientUser.id,
    patientName: patientUser.fullName,
    diagnosis: 'Viral Gastroenteritis',
    notes: 'Loose stools (4–5/day) and mild dehydration for 1 day. Abdomen soft, non-tender. Advised oral rehydration and bland diet.',
    recommendation: 'Plenty of ORS and fluids. Avoid oily food for 3 days. Visit immediately if blood in stool or high fever.',
    issuedDate: '2026-04-02',
  });
  const savedRx2 = await em.save(rx2);
  await em.save([
    em.create(Medication, { prescriptionId: savedRx2.id, name: 'ORS sachets', dosage: '1 sachet in 1L water', frequency: 'After each loose stool', duration: '3 days' }),
    em.create(Medication, { prescriptionId: savedRx2.id, name: 'Racecadotril 100mg', dosage: '1 capsule', frequency: 'Thrice daily', duration: '3 days' }),
  ]);

  console.log('✅  Seed complete');
  console.log('   Admin  : admin@clinic.com  / Admin@123');
  console.log('   Doctor : doctor@clinic.com / Doctor@123');
  console.log('   Patient: patient@clinic.com / Patient@123');

  await AppDataSource.destroy();
}

run().catch((err) => {
  console.error('❌  Seed failed:', err);
  process.exit(1);
});
