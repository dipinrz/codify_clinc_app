import { EntityManager } from 'typeorm';

/**
 * Pulls the next value from a Postgres sequence (created in the migration).
 * Using a DB sequence makes human-readable codes collision-free even under
 * concurrent bookings — no read-modify-write race.
 */
async function nextSeq(manager: EntityManager, seq: string): Promise<number> {
  const rows = await manager.query(`SELECT nextval('${seq}') AS val`);
  return Number(rows[0].val);
}

export async function nextAppointmentCode(manager: EntityManager): Promise<string> {
  return `APT-${await nextSeq(manager, 'appointment_code_seq')}`;
}

export async function nextPrescriptionCode(manager: EntityManager): Promise<string> {
  return `RX-${await nextSeq(manager, 'prescription_code_seq')}`;
}
