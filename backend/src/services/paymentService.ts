import { razorpay, isRazorpayEnabled } from '../config/razorpay.js';
import prisma from '../config/database.js';

export class PaymentService {
  async createPaymentOrder(parkingId: string, amount: number): Promise<any> {
    if (!isRazorpayEnabled) {
      throw new Error('Razorpay is not configured');
    }

    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `parking_${parkingId}`,
      notes: {
        parkingId,
      },
    };

    const order = await razorpay.orders.create(options);

    await prisma.payment.create({
      data: {
        parkingId,
        amount,
        razorpayOrderId: order.id,
        status: 'PENDING',
      },
    });

    return order;
  }

  async verifyPayment(
    parkingId: string,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
  ): Promise<boolean> {
    if (!isRazorpayEnabled) {
      return false;
    }

    const crypto = await import('crypto');
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '');
    hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
    const generatedSignature = hmac.digest('hex');

    const isValid = generatedSignature === razorpaySignature;

    if (isValid) {
      await prisma.payment.updateMany({
        where: { parkingId, razorpayOrderId },
        data: {
          status: 'COMPLETED',
          razorpayPaymentId,
          paymentMethod: 'razorpay',
          paidAt: new Date(),
        },
      });
    }

    return isValid;
  }

  async recordCashPayment(parkingId: string, amount: number): Promise<void> {
    await prisma.payment.create({
      data: {
        parkingId,
        amount,
        status: 'COMPLETED',
        paymentMethod: 'cash',
        paidAt: new Date(),
      },
    });
  }
}

export default new PaymentService();
