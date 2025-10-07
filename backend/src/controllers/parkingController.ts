import { Request, Response } from 'express';
import prisma from '../config/database.js';
import { ApiResponse } from '../types/index.js';
import emailService from '../services/emailService.js';
import paymentService from '../services/paymentService.js';
import { calculateDuration, calculateParkingFee } from '../utils/pricing.js';

export class ParkingController {
  async parkVehicle(req: Request, res: Response) {
    try {
      const { registrationNo, vehicleType, ownerName, ownerEmail, ownerPhone, slotId } = req.body;

      const slot = await prisma.slot.findUnique({
        where: { id: slotId },
        include: { floor: true },
      });

      if (!slot) {
        return res.status(404).json({
          success: false,
          message: 'Slot not found',
        });
      }

      if (slot.status !== 'AVAILABLE') {
        return res.status(400).json({
          success: false,
          message: 'Slot is not available',
        });
      }

      if (slot.vehicleType !== vehicleType) {
        return res.status(400).json({
          success: false,
          message: `This slot is for ${slot.vehicleType.replace('_', '-')} only`,
        });
      }

      let vehicle = await prisma.vehicle.findUnique({
        where: { registrationNo: registrationNo.toUpperCase() },
      });

      if (!vehicle) {
        vehicle = await prisma.vehicle.create({
          data: {
            registrationNo: registrationNo.toUpperCase(),
            vehicleType,
            ownerName,
            ownerEmail,
            ownerPhone,
          },
        });
      }

      const existingParking = await prisma.parking.findFirst({
        where: {
          vehicleId: vehicle.id,
          status: 'ACTIVE',
        },
      });

      if (existingParking) {
        return res.status(400).json({
          success: false,
          message: 'Vehicle is already parked',
        });
      }

      const isReservedSlot = slot.slotType === 'RESERVED';
      const isAuthorized =
        !isReservedSlot ||
        (slot.reservedEmail && slot.reservedEmail.toLowerCase() === ownerEmail.toLowerCase());

      const parking = await prisma.parking.create({
        data: {
          vehicleId: vehicle.id,
          slotId: slot.id,
          isReservedSlot,
        },
        include: {
          vehicle: true,
          slot: {
            include: { floor: true },
          },
        },
      });

      await prisma.slot.update({
        where: { id: slotId },
        data: { status: 'OCCUPIED' },
      });

      try {
        await emailService.sendParkingConfirmation(
          ownerEmail,
          registrationNo.toUpperCase(),
          slot.slotNumber,
          slot.floor.name,
          parking.entryTime
        );
      } catch (emailError) {
        console.error('Failed to send parking confirmation email:', emailError);
      }

      if (isReservedSlot && !isAuthorized) {
        await prisma.parking.update({
          where: { id: parking.id },
          data: { violationNotified: true },
        });

        try {
          const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
          if (adminEmail) {
            await emailService.sendViolationAlert(
              adminEmail,
              registrationNo.toUpperCase(),
              slot.slotNumber,
              slot.floor.name,
              slot.reservedFor || 'Unknown'
            );
          }
        } catch (emailError) {
          console.error('Failed to send violation alert:', emailError);
        }
      }

      const response: ApiResponse = {
        success: true,
        message: 'Vehicle parked successfully',
        data: {
          ...parking,
          violationWarning: isReservedSlot && !isAuthorized,
        },
      };

      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to park vehicle',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async exitVehicle(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const parking = await prisma.parking.findUnique({
        where: { id },
        include: {
          vehicle: true,
          slot: true,
        },
      });

      if (!parking) {
        return res.status(404).json({
          success: false,
          message: 'Parking record not found',
        });
      }

      if (parking.status === 'COMPLETED') {
        return res.status(400).json({
          success: false,
          message: 'Vehicle has already exited',
        });
      }

      const exitTime = new Date();
      const duration = calculateDuration(parking.entryTime, exitTime);
      const amount = calculateParkingFee(duration, parking.vehicle.vehicleType);

      const updatedParking = await prisma.parking.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          exitTime,
          duration,
          amount,
        },
        include: {
          vehicle: true,
          slot: {
            include: { floor: true },
          },
        },
      });

      await prisma.slot.update({
        where: { id: parking.slotId },
        data: { status: 'AVAILABLE' },
      });

      try {
        await emailService.sendExitConfirmation(
          parking.vehicle.ownerEmail,
          parking.vehicle.registrationNo,
          duration,
          Number(amount)
        );
      } catch (emailError) {
        console.error('Failed to send exit confirmation email:', emailError);
      }

      const response: ApiResponse = {
        success: true,
        message: 'Vehicle exited successfully',
        data: {
          ...updatedParking,
          durationMinutes: duration,
          amountDue: Number(amount),
        },
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to process vehicle exit',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getAllParkings(req: Request, res: Response) {
    try {
      const { status, vehicleId, slotId } = req.query;

      const where: any = {};
      if (status) where.status = status;
      if (vehicleId) where.vehicleId = vehicleId;
      if (slotId) where.slotId = slotId;

      const parkings = await prisma.parking.findMany({
        where,
        include: {
          vehicle: true,
          slot: {
            include: { floor: true },
          },
          payment: true,
        },
        orderBy: { entryTime: 'desc' },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Parkings retrieved successfully',
        data: parkings,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve parkings',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getParkingById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const parking = await prisma.parking.findUnique({
        where: { id },
        include: {
          vehicle: true,
          slot: {
            include: { floor: true },
          },
          payment: true,
        },
      });

      if (!parking) {
        return res.status(404).json({
          success: false,
          message: 'Parking record not found',
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Parking retrieved successfully',
        data: parking,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve parking',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createPaymentOrder(req: Request, res: Response) {
    try {
      const { parkingId } = req.body;

      const parking = await prisma.parking.findUnique({
        where: { id: parkingId },
        include: { payment: true },
      });

      if (!parking) {
        return res.status(404).json({
          success: false,
          message: 'Parking record not found',
        });
      }

      if (parking.status !== 'COMPLETED') {
        return res.status(400).json({
          success: false,
          message: 'Vehicle has not exited yet',
        });
      }

      if (parking.payment && parking.payment.status === 'COMPLETED') {
        return res.status(400).json({
          success: false,
          message: 'Payment already completed',
        });
      }

      if (!parking.amount) {
        return res.status(400).json({
          success: false,
          message: 'Amount not calculated',
        });
      }

      const order = await paymentService.createPaymentOrder(parkingId, Number(parking.amount));

      const response: ApiResponse = {
        success: true,
        message: 'Payment order created successfully',
        data: order,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create payment order',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async verifyPayment(req: Request, res: Response) {
    try {
      const { parkingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

      const isValid = await paymentService.verifyPayment(
        parkingId,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      );

      if (!isValid) {
        return res.status(400).json({
          success: false,
          message: 'Payment verification failed',
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Payment verified successfully',
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to verify payment',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async recordCashPayment(req: Request, res: Response) {
    try {
      const { parkingId } = req.body;

      const parking = await prisma.parking.findUnique({
        where: { id: parkingId },
        include: { payment: true },
      });

      if (!parking) {
        return res.status(404).json({
          success: false,
          message: 'Parking record not found',
        });
      }

      if (parking.payment && parking.payment.status === 'COMPLETED') {
        return res.status(400).json({
          success: false,
          message: 'Payment already completed',
        });
      }

      if (!parking.amount) {
        return res.status(400).json({
          success: false,
          message: 'Amount not calculated',
        });
      }

      await paymentService.recordCashPayment(parkingId, Number(parking.amount));

      const response: ApiResponse = {
        success: true,
        message: 'Cash payment recorded successfully',
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to record cash payment',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getDashboardStats(req: Request, res: Response) {
    try {
      const totalSlots = await prisma.slot.count();
      const occupiedSlots = await prisma.slot.count({
        where: { status: 'OCCUPIED' },
      });
      const availableSlots = await prisma.slot.count({
        where: { status: 'AVAILABLE' },
      });

      const activeParkings = await prisma.parking.count({
        where: { status: 'ACTIVE' },
      });

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const todayParkings = await prisma.parking.count({
        where: {
          entryTime: {
            gte: todayStart,
          },
        },
      });

      const todayRevenue = await prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          paidAt: {
            gte: todayStart,
          },
        },
        _sum: {
          amount: true,
        },
      });

      const totalRevenue = await prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
        },
        _sum: {
          amount: true,
        },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Dashboard stats retrieved successfully',
        data: {
          totalSlots,
          occupiedSlots,
          availableSlots,
          activeParkings,
          todayParkings,
          todayRevenue: Number(todayRevenue._sum.amount || 0),
          totalRevenue: Number(totalRevenue._sum.amount || 0),
        },
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve dashboard stats',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export default new ParkingController();
