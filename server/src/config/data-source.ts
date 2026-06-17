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

const entities = [User, Doctor, Appointment, Payment, Refund, Prescription, Medication];
const migrations = [__dirname + '/../migrations/*.{ts,js}'];

// Neon and other cloud Postgres providers require SSL and work more reliably
// with a connection URL (supports connect_timeout, sslmode as query params).
const useUrl = env.DB_SSL;
const connectionUrl = useUrl
  ? `postgresql://${env.DB_USERNAME}:${encodeURIComponent(env.DB_PASSWORD)}@${env.DB_HOST}:${env.DB_PORT}/${env.DB_DATABASE}?sslmode=require&connect_timeout=30`
  : undefined;

export const AppDataSource = useUrl
  ? new DataSource({
      type: 'postgres',
      url: connectionUrl,
      synchronize: env.DB_SYNCHRONIZE,
      logging: env.DB_LOGGING,
      entities,
      migrations,
      subscribers: [],
    })
  : new DataSource({
      type: 'postgres',
      host: env.DB_HOST,
      port: env.DB_PORT,
      username: env.DB_USERNAME,
      password: env.DB_PASSWORD,
      database: env.DB_DATABASE,
      synchronize: env.DB_SYNCHRONIZE,
      logging: env.DB_LOGGING,
      entities,
      migrations,
      subscribers: [],
    });
