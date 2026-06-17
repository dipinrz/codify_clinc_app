import { Router } from 'express';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { authenticate, authorize } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { created, ok } from '../../common/utils/apiResponse';
import { UserRole } from '../../common/types/enums';
import { prescriptionService } from './prescription.service';
import { toPrescriptionDTO } from './prescription.mapper';
import { createPrescriptionSchema, idParam } from './prescription.schemas';

export const prescriptionRouter = Router();

prescriptionRouter.use(authenticate);

prescriptionRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const list = await prescriptionService.list(req.user!);
    return ok(res, list.map(toPrescriptionDTO));
  }),
);

prescriptionRouter.post(
  '/',
  authorize(UserRole.DOCTOR),
  validate({ body: createPrescriptionSchema }),
  asyncHandler(async (req, res) => {
    const rx = await prescriptionService.create(req.user!, req.body);
    return created(res, toPrescriptionDTO(rx));
  }),
);

prescriptionRouter.get(
  '/:id',
  validate({ params: idParam }),
  asyncHandler(async (req, res) => {
    const rx = await prescriptionService.getById(req.user!, req.params.id);
    return ok(res, toPrescriptionDTO(rx));
  }),
);
