import { Router } from 'express';
import floorRoutes from './floorRoutes.js';
import slotRoutes from './slotRoutes.js';
import vehicleRoutes from './vehicleRoutes.js';
import parkingRoutes from './parkingRoutes.js';

const router = Router();

router.use('/floors', floorRoutes);
router.use('/slots', slotRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/parkings', parkingRoutes);

export default router;
