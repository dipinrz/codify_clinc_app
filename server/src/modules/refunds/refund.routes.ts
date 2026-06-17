import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { authenticate, authorize } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { ok } from '../../common/utils/apiResponse';
import { UserRole } from '../../common/types/enums';
import { refundService } from './refund.service';

export const refundRouter = Router();

const idParam = z.object({ id: z.string().uuid() });

refundRouter.use(authenticate, authorize(UserRole.ADMIN));

refundRouter.get(
  '/',
  asyncHandler(async (_req, res) => ok(res, await refundService.list())),
);

refundRouter.patch(
  '/:id/process',
  validate({ params: idParam }),
  asyncHandler(async (req, res) => ok(res, await refundService.advance(req.params.id))),
);
