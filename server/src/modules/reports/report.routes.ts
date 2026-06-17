import { Router } from 'express';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { authenticate, authorize } from '../../middlewares/auth';
import { ok } from '../../common/utils/apiResponse';
import { ForbiddenError } from '../../common/errors/AppError';
import { UserRole } from '../../common/types/enums';
import { reportService } from './report.service';

export const reportRouter = Router();

reportRouter.use(authenticate);

reportRouter.get(
  '/admin',
  authorize(UserRole.ADMIN),
  asyncHandler(async (_req, res) => ok(res, await reportService.adminOverview())),
);

reportRouter.get(
  '/doctor',
  authorize(UserRole.DOCTOR),
  asyncHandler(async (req, res) => {
    if (!req.user!.doctorId) throw new ForbiddenError('No doctor profile linked to this account');
    return ok(res, await reportService.doctorOverview(req.user!.doctorId));
  }),
);
