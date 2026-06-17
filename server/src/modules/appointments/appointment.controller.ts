import { Request, Response } from 'express';
import { created, ok } from '../../common/utils/apiResponse';
import { appointmentService } from './appointment.service';
import { toAppointmentDTO } from './appointment.mapper';

export const appointmentController = {
  async create(req: Request, res: Response) {
    const appt = await appointmentService.createBooking(req.user!, req.body);
    return created(res, toAppointmentDTO(appt));
  },

  async createManual(req: Request, res: Response) {
    const appt = await appointmentService.manualBooking(req.user!, req.body);
    return created(res, toAppointmentDTO(appt));
  },

  async list(req: Request, res: Response) {
    const appts = await appointmentService.list(req.user!, req.query as never);
    return ok(res, appts.map(toAppointmentDTO), 200, { total: appts.length });
  },

  async getOne(req: Request, res: Response) {
    const appt = await appointmentService.getById(req.user!, req.params.id);
    return ok(res, toAppointmentDTO(appt));
  },

  async cancel(req: Request, res: Response) {
    const appt = await appointmentService.cancel(req.user!, req.params.id);
    return ok(res, toAppointmentDTO(appt));
  },
};
