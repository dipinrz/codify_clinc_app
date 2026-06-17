import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1750000000000 implements MigrationInterface {
  name = 'InitSchema1750000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`CREATE TYPE user_role_enum AS ENUM ('patient', 'doctor', 'admin')`);
    await queryRunner.query(`CREATE TYPE sex_enum AS ENUM ('M', 'F')`);
    await queryRunner.query(`CREATE TYPE appointment_status_enum AS ENUM ('Pending Payment', 'Confirmed', 'Completed', 'Cancelled', 'Refunded')`);
    await queryRunner.query(`CREATE TYPE booking_channel_enum AS ENUM ('online', 'manual')`);
    await queryRunner.query(`CREATE TYPE payment_method_enum AS ENUM ('card', 'upi', 'netbanking', 'offline')`);
    await queryRunner.query(`CREATE TYPE payment_status_enum AS ENUM ('Pending', 'Paid', 'Failed', 'Refunded')`);
    await queryRunner.query(`CREATE TYPE refund_status_enum AS ENUM ('Pending', 'Processing', 'Completed')`);
    await queryRunner.query(`CREATE TYPE refund_reason_enum AS ENUM ('patient_cancelled', 'clinic_cancelled')`);

    await queryRunner.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(255) NOT NULL,
        "passwordHash" VARCHAR(255) NOT NULL,
        "fullName" VARCHAR(120) NOT NULL,
        role user_role_enum NOT NULL DEFAULT 'patient',
        phone VARCHAR(20),
        age INT,
        sex sex_enum,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_users_email" ON users (email)`);

    await queryRunner.query(`
      CREATE TABLE doctors (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        name VARCHAR(120) NOT NULL,
        specialization VARCHAR(160) NOT NULL,
        "registrationNo" VARCHAR(60) NOT NULL,
        "consultationFee" INT NOT NULL,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_doctors_registrationNo" ON doctors ("registrationNo")`);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_doctors_user_id" ON doctors (user_id)`);

    await queryRunner.query(`CREATE SEQUENCE appointment_code_seq START 2000`);
    await queryRunner.query(`CREATE SEQUENCE prescription_code_seq START 1000`);

    await queryRunner.query(`
      CREATE TABLE appointments (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        code VARCHAR(20) NOT NULL,
        patient_id UUID REFERENCES users(id) ON DELETE SET NULL,
        "patientName" VARCHAR(120) NOT NULL,
        "patientAge" INT NOT NULL,
        "patientSex" sex_enum NOT NULL,
        doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,
        date DATE NOT NULL,
        slot_time VARCHAR(5) NOT NULL,
        status appointment_status_enum NOT NULL DEFAULT 'Pending Payment',
        fee INT NOT NULL,
        reason VARCHAR(500) NOT NULL,
        channel booking_channel_enum NOT NULL DEFAULT 'online',
        created_by_id UUID,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_appointments_code" ON appointments (code)`);
    await queryRunner.query(`CREATE INDEX "IDX_appointments_date" ON appointments (date)`);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_doctor_slot_active" ON appointments (doctor_id, date, slot_time)
      WHERE status NOT IN ('Cancelled', 'Refunded')
    `);

    await queryRunner.query(`
      CREATE TABLE payments (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        appointment_id UUID NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
        amount INT NOT NULL,
        method payment_method_enum NOT NULL,
        status payment_status_enum NOT NULL DEFAULT 'Pending',
        "transactionRef" VARCHAR(60),
        "paidAt" TIMESTAMPTZ,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE refunds (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        appointment_id UUID NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
        status refund_status_enum NOT NULL DEFAULT 'Pending',
        pct INT NOT NULL,
        amount INT NOT NULL,
        reason refund_reason_enum NOT NULL,
        "completedAt" TIMESTAMPTZ,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE prescriptions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        code VARCHAR(20) NOT NULL,
        appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
        doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,
        patient_id UUID REFERENCES users(id) ON DELETE SET NULL,
        "patientName" VARCHAR(120) NOT NULL,
        diagnosis VARCHAR(200) NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        recommendation TEXT NOT NULL DEFAULT '',
        "issuedDate" DATE NOT NULL,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_prescriptions_code" ON prescriptions (code)`);

    await queryRunner.query(`
      CREATE TABLE medications (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
        name VARCHAR(160) NOT NULL,
        dosage VARCHAR(120) NOT NULL,
        frequency VARCHAR(120) NOT NULL,
        duration VARCHAR(60) NOT NULL,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS medications`);
    await queryRunner.query(`DROP TABLE IF EXISTS prescriptions`);
    await queryRunner.query(`DROP TABLE IF EXISTS refunds`);
    await queryRunner.query(`DROP TABLE IF EXISTS payments`);
    await queryRunner.query(`DROP TABLE IF EXISTS appointments`);
    await queryRunner.query(`DROP SEQUENCE IF EXISTS prescription_code_seq`);
    await queryRunner.query(`DROP SEQUENCE IF EXISTS appointment_code_seq`);
    await queryRunner.query(`DROP TABLE IF EXISTS doctors`);
    await queryRunner.query(`DROP TABLE IF EXISTS users`);
    await queryRunner.query(`DROP TYPE IF EXISTS refund_reason_enum`);
    await queryRunner.query(`DROP TYPE IF EXISTS refund_status_enum`);
    await queryRunner.query(`DROP TYPE IF EXISTS payment_status_enum`);
    await queryRunner.query(`DROP TYPE IF EXISTS payment_method_enum`);
    await queryRunner.query(`DROP TYPE IF EXISTS booking_channel_enum`);
    await queryRunner.query(`DROP TYPE IF EXISTS appointment_status_enum`);
    await queryRunner.query(`DROP TYPE IF EXISTS sex_enum`);
    await queryRunner.query(`DROP TYPE IF EXISTS user_role_enum`);
    await queryRunner.query(`DROP EXTENSION IF EXISTS "uuid-ossp"`);
  }
}
