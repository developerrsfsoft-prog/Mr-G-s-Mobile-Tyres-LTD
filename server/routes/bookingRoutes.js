import { Router } from 'express';
import {
  createBooking,
  listBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
} from '../controllers/bookingController.js';
import { requireAdmin } from '../middleware/auth.js';
import { formSubmissionLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/', formSubmissionLimiter, createBooking);
router.get('/', requireAdmin, listBookings);
router.get('/:id', requireAdmin, getBookingById);
router.put('/:id', requireAdmin, updateBooking);
router.delete('/:id', requireAdmin, deleteBooking);

export default router;
