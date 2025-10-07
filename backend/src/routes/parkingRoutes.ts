import { Router } from 'express';
import parkingController from '../controllers/parkingController.js';

const router = Router();

router.get('/', parkingController.getAllParkings);
router.get('/stats/dashboard', parkingController.getDashboardStats);
router.get('/:id', parkingController.getParkingById);
router.post('/park', parkingController.parkVehicle);
router.post('/:id/exit', parkingController.exitVehicle);
router.post('/payment/order', parkingController.createPaymentOrder);
router.post('/payment/verify', parkingController.verifyPayment);
router.post('/payment/cash', parkingController.recordCashPayment);

export default router;
