import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { validate } from '../../middlewares/validate';
import { ok } from '../../common/utils/apiResponse';
import { doctorService } from './doctor.service';
import { toDoctorDTO } from './doctor.mapper';

export const doctorRouter = Router();

const idParam = z.object({ id: z.string().uuid() });

doctorRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const doctors = await doctorService.list();
    return ok(res, doctors.map(toDoctorDTO));
  }),
);

doctorRouter.get(
  '/:id',
  validate({ params: idParam }),
  asyncHandler(async (req, res) => {
    const doctor = await doctorService.getById(req.params.id);
    return ok(res, toDoctorDTO(doctor));
  }),
);
