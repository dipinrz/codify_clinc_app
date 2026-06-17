import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { authenticate, authorize } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { ok } from '../../common/utils/apiResponse';
import { PaymentMethod, UserRole } from '../../common/types/enums';
import { paymentService } from './payment.service';
import { toAppointmentDTO } from '../appointments/appointment.mapper';

export const paymentRouter = Router();

const params = z.object({ appointmentId: z.string().uuid() });
const body = z.object({ method: z.nativeEnum(PaymentMethod).optional() });

// POST /payments/:appointmentId/pay — simulate paying for a pending booking.
paymentRouter.post(
  '/:appointmentId/pay',
  authenticate,
  authorize(UserRole.PATIENT, UserRole.ADMIN),
  validate({ params, body }),
  asyncHandler(async (req, res) => {
    const appt = await paymentService.pay(req.user!, req.params.appointmentId, req.body.method);
    return ok(res, toAppointmentDTO(appt));
  }),
);
