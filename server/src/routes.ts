import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes';
import { doctorRouter } from './modules/doctors/doctor.routes';
import { slotRouter } from './modules/slots/slot.routes';
import { appointmentRouter } from './modules/appointments/appointment.routes';
import { paymentRouter } from './modules/payments/payment.routes';
import { refundRouter } from './modules/refunds/refund.routes';
import { prescriptionRouter } from './modules/prescriptions/prescription.routes';
import { reportRouter } from './modules/reports/report.routes';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/doctors', doctorRouter);
apiRouter.use('/slots', slotRouter);
apiRouter.use('/appointments', appointmentRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/refunds', refundRouter);
apiRouter.use('/prescriptions', prescriptionRouter);
apiRouter.use('/reports', reportRouter);
