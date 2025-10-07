import { Router } from 'express';
import floorController from '../controllers/floorController.js';

const router = Router();

router.get('/', floorController.getAllFloors);
router.get('/:id', floorController.getFloorById);
router.post('/', floorController.createFloor);
router.put('/:id', floorController.updateFloor);
router.delete('/:id', floorController.deleteFloor);

export default router;
