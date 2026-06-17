import { AppDataSource } from '../../config/data-source';
import { Refund } from '../../entities/Refund';
import { Appointment } from '../../entities/Appointment';
import { Payment } from '../../entities/Payment';
import {
  AppointmentStatus,
  PaymentStatus,
  RefundStatus,
} from '../../common/types/enums';
import { ConflictError, NotFoundError } from '../../common/errors/AppError';
import { formatINR } from '../../common/utils/time';

const refundRepo = () => AppDataSource.getRepository(Refund);

function toRefundDTO(r: Refund) {
  return {
    id: r.id,
    appointmentId: r.appointmentId,
    status: r.status,
    pct: r.pct,
    amount: r.amount,
    amountLabel: formatINR(r.amount),
    reason: r.reason,
    completedAt: r.completedAt,
    appointment: r.appointment
      ? {
          code: r.appointment.code,
          patientName: r.appointment.patientName,
          date: r.appointment.date,
          slotTime: r.appointment.slotTime,
        }
      : undefined,
  };
}

export const refundService = {
  async list() {
    const refunds = await refundRepo().find({ relations: ['appointment'], order: { createdAt: 'DESC' } });
    return refunds.map(toRefundDTO);
  },

  /** Advance Pending → Processing → Completed. On completion, settle the books. */
  async advance(id: string) {
    return AppDataSource.transaction(async (manager) => {
      const refund = await manager.findOne(Refund, { where: { id }, relations: ['appointment'] });
      if (!refund) throw new NotFoundError('Refund not found');
      if (refund.status === RefundStatus.COMPLETED) {
        throw new ConflictError('Refund is already completed');
      }

      if (refund.status === RefundStatus.PENDING) {
        refund.status = RefundStatus.PROCESSING;
      } else {
        refund.status = RefundStatus.COMPLETED;
        refund.completedAt = new Date();
        // Reflect settlement on the appointment + payment.
        await manager.update(Appointment, { id: refund.appointmentId }, {
          status: AppointmentStatus.REFUNDED,
        });
        await manager.update(Payment, { appointmentId: refund.appointmentId }, {
          status: PaymentStatus.REFUNDED,
        });
      }
      await manager.save(refund);

      const fresh = await manager.findOneOrFail(Refund, { where: { id }, relations: ['appointment'] });
      return toRefundDTO(fresh);
    });
  },
};
