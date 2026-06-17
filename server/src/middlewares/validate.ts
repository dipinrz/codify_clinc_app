import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { UnprocessableError } from '../common/errors/AppError';

interface Schemas {
  body?: AnyZodObject;
  query?: AnyZodObject;
  params?: AnyZodObject;
}

/**
 * Validates and COERCES request parts against zod schemas. Parsed (typed)
 * values overwrite the raw request data so downstream handlers get clean input.
 */
export function validate(schemas: Schemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) req.params = schemas.params.parse(req.params) as Request['params'];
      if (schemas.query) {
        // req.query is a read-only getter in Express 5-ish setups; assign defensively.
        Object.assign(req.query, schemas.query.parse(req.query));
      }
      if (schemas.body) req.body = schemas.body.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        throw new UnprocessableError('Validation failed', err.flatten());
      }
      throw err;
    }
  };
}
