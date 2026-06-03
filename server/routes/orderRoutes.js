import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/all', authorize('admin'), getAllOrders);
router.get('/:id', getOrder);
router.put('/:id', authorize('admin'), updateOrderStatus);

export default router;
