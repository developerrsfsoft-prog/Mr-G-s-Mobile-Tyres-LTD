import { Router } from 'express';
import {
  listLocations,
  getLocationBySlug,
  createLocation,
  updateLocation,
  deleteLocation,
} from '../controllers/locationController.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAdmin, listLocations);
router.get('/:slug', optionalAdmin, getLocationBySlug);
router.post('/', requireAdmin, createLocation);
router.put('/:id', requireAdmin, updateLocation);
router.delete('/:id', requireAdmin, deleteLocation);

export default router;
