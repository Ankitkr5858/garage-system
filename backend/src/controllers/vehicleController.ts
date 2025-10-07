import { Request, Response } from 'express';
import prisma from '../config/database.js';
import { ApiResponse } from '../types/index.js';

export class VehicleController {
  async getAllVehicles(req: Request, res: Response) {
    try {
      const { search, vehicleType } = req.query;

      const where: any = {};

      if (search) {
        where.OR = [
          { registrationNo: { contains: search as string, mode: 'insensitive' } },
          { ownerName: { contains: search as string, mode: 'insensitive' } },
          { ownerEmail: { contains: search as string, mode: 'insensitive' } },
        ];
      }

      if (vehicleType) {
        where.vehicleType = vehicleType;
      }

      const vehicles = await prisma.vehicle.findMany({
        where,
        include: {
          parkings: {
            where: { status: 'ACTIVE' },
            include: {
              slot: {
                include: { floor: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Vehicles retrieved successfully',
        data: vehicles,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve vehicles',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getVehicleById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const vehicle = await prisma.vehicle.findUnique({
        where: { id },
        include: {
          parkings: {
            include: {
              slot: {
                include: { floor: true },
              },
              payment: true,
            },
            orderBy: { entryTime: 'desc' },
          },
        },
      });

      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Vehicle retrieved successfully',
        data: vehicle,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve vehicle',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getVehicleByRegistration(req: Request, res: Response) {
    try {
      const { registrationNo } = req.params;

      const vehicle = await prisma.vehicle.findUnique({
        where: { registrationNo: registrationNo.toUpperCase() },
        include: {
          parkings: {
            include: {
              slot: {
                include: { floor: true },
              },
              payment: true,
            },
            orderBy: { entryTime: 'desc' },
            take: 1,
          },
        },
      });

      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Vehicle retrieved successfully',
        data: vehicle,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve vehicle',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createVehicle(req: Request, res: Response) {
    try {
      const { registrationNo, vehicleType, ownerName, ownerEmail, ownerPhone } = req.body;

      const existingVehicle = await prisma.vehicle.findUnique({
        where: { registrationNo: registrationNo.toUpperCase() },
      });

      if (existingVehicle) {
        return res.status(400).json({
          success: false,
          message: 'Vehicle with this registration number already exists',
        });
      }

      const vehicle = await prisma.vehicle.create({
        data: {
          registrationNo: registrationNo.toUpperCase(),
          vehicleType,
          ownerName,
          ownerEmail,
          ownerPhone,
        },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Vehicle registered successfully',
        data: vehicle,
      };

      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to register vehicle',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateVehicle(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { ownerName, ownerEmail, ownerPhone } = req.body;

      const vehicle = await prisma.vehicle.update({
        where: { id },
        data: {
          ownerName,
          ownerEmail,
          ownerPhone,
        },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Vehicle updated successfully',
        data: vehicle,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update vehicle',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteVehicle(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const activeParking = await prisma.parking.findFirst({
        where: {
          vehicleId: id,
          status: 'ACTIVE',
        },
      });

      if (activeParking) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete vehicle with active parking',
        });
      }

      await prisma.vehicle.delete({
        where: { id },
      });

      const response: ApiResponse = {
        success: true,
        message: 'Vehicle deleted successfully',
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete vehicle',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export default new VehicleController();
