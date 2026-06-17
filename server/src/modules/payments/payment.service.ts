import { AppDataSource } from '../../config/data-source';
import { Appointment } from '../../entities/Appointment';
import { Payment } from '../../entities/Payment';
import {
  AppointmentStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../../common/types/enums';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../common/errors/AppError';

const RELATIONS = ['doctor', 'payment', 'refund'];

/**
 * Simulated payment capture. In a real system this is where a gateway
 * (Razorpay/Stripe) intent would be confirmed; here we deterministically
 * mark the payment Paid and move the appointment to Confirmed.
 */
export const paymentService = {
  async pay(authUser: Express.AuthUser, appointmentId: string, method?: PaymentMethod) {
    return AppDataSource.transaction(async (manager) => {
      const appt = await manager.findOne(Appointment, {
        where: { id: appointmentId },
        relations: ['payment'],
      });
      if (!appt) throw new NotFoundError('Appointment not found');

      const isOwner = authUser.role === UserRole.PATIENT && appt.patientId === authUser.id;
      if (!isOwner && authUser.role !== UserRole.ADMIN) {
        throw new ForbiddenError('You cannot pay for this appointment');
      }

      if (appt.status !== AppointmentStatus.PENDING_PAYMENT) {
        throw new ConflictError(`Appointment is not awaiting payment (status: ${appt.status})`);
      }

      let payment = appt.payment;
      if (!payment) {
        payment = manager.create(Payment, {
          appointmentId: appt.id,
          amount: appt.fee,
          method: method ?? PaymentMethod.CARD,
        });
      }
      if (method) payment.method = method;
      payment.status = PaymentStatus.PAID;
      payment.transactionRef = `SIM-${appt.code}-${payment.amount}`;
      payment.paidAt = new Date();
      await manager.save(payment);

      appt.status = AppointmentStatus.CONFIRMED;
      await manager.save(appt);

      return manager.findOneOrFail(Appointment, { where: { id: appt.id }, relations: RELATIONS });
    });
  },
};
