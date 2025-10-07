import Razorpay from 'razorpay';
import dotenv from 'dotenv';

dotenv.config();

export const isRazorpayEnabled = Boolean(
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
);

// Only initialize Razorpay client when keys are configured to avoid runtime errors in dev
export const razorpay = isRazorpayEnabled
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID as string,
      key_secret: process.env.RAZORPAY_KEY_SECRET as string,
    })
  : undefined as unknown as Razorpay;
