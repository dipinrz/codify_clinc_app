import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { validate } from '../../middlewares/validate';
import { ok } from '../../common/utils/apiResponse';
import { slotService } from './slot.service';

export const slotRouter = Router();

const windowQuery = z.object({ doctorId: z.string().uuid().optional() });
const dayQuery = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  doctorId: z.string().uuid().optional(),
});

// GET /slots — availability across the whole booking window.
slotRouter.get(
  '/',
  validate({ query: windowQuery }),
  asyncHandler(async (req, res) => {
    const data = await slotService.getWindow(req.query.doctorId as string | undefined);
    return ok(res, data);
  }),
);

// GET /slots/day?date=YYYY-MM-DD — availability for a single day.
slotRouter.get(
  '/day',
  validate({ query: dayQuery }),
  asyncHandler(async (req, res) => {
    const data = await slotService.getDay(req.query.date as string, req.query.doctorId as string | undefined);
    return ok(res, data);
  }),
);
