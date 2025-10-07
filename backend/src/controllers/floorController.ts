import { Request, Response } from 'express';
import prisma from '../config/database.js';
import { ApiResponse } from '../types/index.js';

export class FloorController {
  async getAllFloors(_req: Request, res: Response) {
    try {
      const floors = await prisma.floor.findMany({
        orderBy: { number: 'asc' },
        include: {
          slots: {
            select: {
              status: true,
              slotType: true,
            },
          },
        },
      });

      const floorsWithStats = floors.map((floor) => ({
        ...floor,
        totalSlots: floor.slots.length,
        availableSlots: floor.slots.filter((s) => s.status === 'AVAILABLE').length,
        occupiedSlots: floor.slots.filter((s) => s.status === 'OCCUPIED').length,
      }));

      const response: ApiResponse = {
        success: true,
        message: 'Floors retrieved successfully',
        data: floorsWithStats,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve floors',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getFloorById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const floor = await prisma.floor.findUnique({
        where: { id },
        include: {
          slots: {
            include: {
              parkings: {
                where: { status: 'ACTIVE' },
                include: { vehicle: true },
              },
            },
            orderBy: { slotNumber: 'asc' },
          },
        },
      });

      if (!floor) {
        return res.status(404).json({
          success: false,
          message: 'Floor not found',
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Floor retrieved successfully',
        data: floor,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve floor',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createFloor(req: Request, res: Response) {
    try {
      const { number, name } = req.body;

      const existingFloor = await prisma.floor.findUnique({
        where: { number },
      });

      if (existingFloor) {
        return res.status(400).json({
          success: false,
          message: 'Floor with this number already exists',
        });
      }

      const floor = await prisma.floor.create({
        data: { number, name },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Floor created successfully',
        data: floor,
      };

      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create floor',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateFloor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name } = req.body;

      const floor = await prisma.floor.update({
        where: { id },
        data: { name },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Floor updated successfully',
        data: floor,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update floor',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteFloor(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const slotsWithActiveParking = await prisma.slot.findFirst({
        where: {
          floorId: id,
          parkings: {
            some: { status: 'ACTIVE' },
          },
        },
      });

      if (slotsWithActiveParking) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete floor with active parkings',
        });
      }

      await prisma.floor.delete({
        where: { id },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Floor deleted successfully',
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete floor',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export default new FloorController();
