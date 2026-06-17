import { Request, Response } from 'express';
import { created, ok } from '../../common/utils/apiResponse';
import { authService } from './auth.service';

export const authController = {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body);
    return created(res, result);
  },

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body);
    return ok(res, result);
  },

  async refresh(req: Request, res: Response) {
    const tokens = await authService.refresh(req.body.refreshToken);
    return ok(res, tokens);
  },

  async me(req: Request, res: Response) {
    const user = await authService.me(req.user!.id);
    return ok(res, user);
  },
};
