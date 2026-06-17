import { Router } from 'express';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { authenticate, authorize } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { UserRole } from '../../common/types/enums';
import { appointmentController } from './appointment.controller';
import {
  createBookingSchema,
  idParam,
  listAppointmentsQuery,
  manualBookingSchema,
} from './appointment.schemas';

export const appointmentRouter = Router();

// All appointment routes require authentication.
appointmentRouter.use(authenticate);

appointmentRouter.get(
  '/',
  validate({ query: listAppointmentsQuery }),
  asyncHandler(appointmentController.list),
);

appointmentRouter.post(
  '/',
  authorize(UserRole.PATIENT),
  validate({ body: createBookingSchema }),
  asyncHandler(appointmentController.create),
);

appointmentRouter.post(
  '/manual',
  authorize(UserRole.ADMIN),
  validate({ body: manualBookingSchema }),
  asyncHandler(appointmentController.createManual),
);

appointmentRouter.get(
  '/:id',
  validate({ params: idParam }),
  asyncHandler(appointmentController.getOne),
);

appointmentRouter.patch(
  '/:id/cancel',
  validate({ params: idParam }),
  asyncHandler(appointmentController.cancel),
);
