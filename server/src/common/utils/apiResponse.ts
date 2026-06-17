import { Response } from 'express';

interface Meta {
  page?: number;
  pageSize?: number;
  total?: number;
  [key: string]: unknown;
}

/** Standard success envelope used by every endpoint. */
export function ok<T>(res: Response, data: T, status = 200, meta?: Meta): Response {
  return res.status(status).json({ success: true, data, ...(meta ? { meta } : {}) });
}

export function created<T>(res: Response, data: T, meta?: Meta): Response {
  return ok(res, data, 201, meta);
}
