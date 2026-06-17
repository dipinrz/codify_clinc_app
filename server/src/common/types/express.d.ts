import { UserRole } from './enums';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface AuthUser {
      id: string;
      email: string;
      role: UserRole;
      doctorId?: string | null;
    }
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
