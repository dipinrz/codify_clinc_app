import { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../common/utils/jwt';
import { ForbiddenError, UnauthorizedError } from '../common/errors/AppError';
import { UserRole } from '../common/types/enums';

/** Populates req.user from a Bearer access token; 401 if missing/invalid. */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing Bearer token');
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyAccessToken(token);
  req.user = {
    id: payload.sub,
    email: payload.email,
    role: payload.role,
    doctorId: payload.doctorId ?? null,
  };
  next();
}

/** Restricts a route to one or more roles. Must run after `authenticate`. */
export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) throw new UnauthorizedError();
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(`Requires role: ${roles.join(' or ')}`);
    }
    next();
  };
}
