import { NextFunction, Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { ZodError } from 'zod';
import { AppError } from '../common/errors/AppError';
import { logger } from '../config/logger';
import { isProd } from '../config/env';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.originalUrl} not found` },
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  // Known, expected application errors.
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) },
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(422).json({
      success: false,
      error: { code: 'UNPROCESSABLE_ENTITY', message: 'Validation failed', details: err.flatten() },
    });
    return;
  }

  // Postgres unique-violation surfaced through TypeORM.
  if (err instanceof QueryFailedError && (err as unknown as { code?: string }).code === '23505') {
    res.status(409).json({
      success: false,
      error: { code: 'CONFLICT', message: 'That record already exists or the slot was just taken.' },
    });
    return;
  }

  // Unexpected — log full detail, return opaque 500.
  logger.error({ err, path: req.originalUrl, method: req.method }, 'Unhandled error');
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: isProd ? 'Something went wrong' : (err as Error)?.message ?? 'Unknown error',
    },
  });
}
