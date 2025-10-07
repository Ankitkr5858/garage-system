import { Request, Response } from 'express';
import prisma from '../config/database.js';
import { ApiResponse } from '../types/index.js';
import emailService from '../services/emailService.js';

export class SlotController {
  async getAllSlots(req: Request, res: Response) {
    try {
      const { floorId, vehicleType, slotType, status } = req.query;

      const where: any = {};
      if (floorId) where.floorId = floorId;
      if (vehicleType) where.vehicleType = vehicleType;
      if (slotType) where.slotType = slotType;
      if (status) where.status = status;

      const slots = await prisma.slot.findMany({
        where,
        include: {
          floor: true,
          parkings: {
            where: { status: 'ACTIVE' },
            include: { vehicle: true },
          },
        },
        orderBy: [{ floor: { number: 'asc' } }, { slotNumber: 'asc' }],
      });

      const response: ApiResponse = {
        success: true,
        message: 'Slots retrieved successfully',
        data: slots,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve slots',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getAvailableSlots(req: Request, res: Response) {
    try {
      const { vehicleType } = req.query;

      const where: any = {
        status: 'AVAILABLE',
      };

      if (vehicleType) {
        where.vehicleType = vehicleType;
      }

      const slots = await prisma.slot.findMany({
        where,
        include: { floor: true },
        orderBy: [{ floor: { number: 'asc' } }, { slotNumber: 'asc' }],
      });

      const groupedByFloor = slots.reduce((acc: any, slot) => {
        const floorNum = slot.floor.number;
        if (!acc[floorNum]) {
          acc[floorNum] = {
            floorNumber: floorNum,
            floorName: slot.floor.name,
            slots: [],
          };
        }
        acc[floorNum].slots.push(slot);
        return acc;
      }, {});

      const response: ApiResponse = {
        success: true,
        message: 'Available slots retrieved successfully',
        data: Object.values(groupedByFloor),
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve available slots',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getSlotById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const slot = await prisma.slot.findUnique({
        where: { id },
        include: {
          floor: true,
          parkings: {
            include: {
              vehicle: true,
              payment: true,
            },
            orderBy: { entryTime: 'desc' },
            take: 10,
          },
        },
      });

      if (!slot) {
        return res.status(404).json({
          success: false,
          message: 'Slot not found',
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Slot retrieved successfully',
        data: slot,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve slot',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createSlot(req: Request, res: Response) {
    try {
      const { slotNumber, floorId, vehicleType, slotType, reservedFor, reservedEmail } = req.body;

      const existingSlot = await prisma.slot.findUnique({
        where: {
          floorId_slotNumber: {
            floorId,
            slotNumber,
          },
        },
      });

      if (existingSlot) {
        return res.status(400).json({
          success: false,
          message: 'Slot with this number already exists on this floor',
        });
      }

      const slot = await prisma.slot.create({
        data: {
          slotNumber,
          floorId,
          vehicleType,
          slotType,
          reservedFor: slotType === 'RESERVED' ? reservedFor : null,
          reservedEmail: slotType === 'RESERVED' ? reservedEmail : null,
        },
        include: { floor: true },
      });

      if (slotType === 'RESERVED' && reservedEmail && reservedFor) {
        try {
          await emailService.sendReservationConfirmation(
            reservedEmail,
            reservedFor,
            slotNumber,
            slot.floor.name
          );
        } catch (emailError) {
          console.error('Failed to send reservation email:', emailError);
        }
      }

      const response: ApiResponse = {
        success: true,
        message: 'Slot created successfully',
        data: slot,
      };

      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create slot',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateSlot(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { slotType, status, reservedFor, reservedEmail } = req.body;

      const existingSlot = await prisma.slot.findUnique({
        where: { id },
        include: { floor: true },
      });

      if (!existingSlot) {
        return res.status(404).json({
          success: false,
          message: 'Slot not found',
        });
      }

      const slot = await prisma.slot.update({
        where: { id },
        data: {
          slotType,
          status,
          reservedFor: slotType === 'RESERVED' ? reservedFor : null,
          reservedEmail: slotType === 'RESERVED' ? reservedEmail : null,
        },
        include: { floor: true },
      });

      if (
        slotType === 'RESERVED' &&
        reservedEmail &&
        reservedFor &&
        (existingSlot.slotType !== 'RESERVED' ||
          existingSlot.reservedEmail !== reservedEmail)
      ) {
        try {
          await emailService.sendReservationConfirmation(
            reservedEmail,
            reservedFor,
            slot.slotNumber,
            slot.floor.name
          );
        } catch (emailError) {
          console.error('Failed to send reservation email:', emailError);
        }
      }

      const response: ApiResponse = {
        success: true,
        message: 'Slot updated successfully',
        data: slot,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update slot',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteSlot(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const activeParking = await prisma.parking.findFirst({
        where: {
          slotId: id,
          status: 'ACTIVE',
        },
      });

      if (activeParking) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete slot with active parking',
        });
      }

      await prisma.slot.delete({
        where: { id },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Slot deleted successfully',
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete slot',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export default new SlotController();
