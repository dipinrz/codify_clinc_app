import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { env } from './env';
import { User } from '../entities/User';
import { Doctor } from '../entities/Doctor';
import { Appointment } from '../entities/Appointment';
import { Payment } from '../entities/Payment';
import { Refund } from '../entities/Refund';
import { Prescription } from '../entities/Prescription';
import { Medication } from '../entities/Medication';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USERNAME,
  password: env.DB_PASSWORD,
  database: env.DB_DATABASE,
  synchronize: env.DB_SYNCHRONIZE,
  logging: env.DB_LOGGING,
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
  entities: [User, Doctor, Appointment, Payment, Refund, Prescription, Medication],
  migrations: [__dirname + '/../migrations/*.{ts,js}'],
  subscribers: [],
});
