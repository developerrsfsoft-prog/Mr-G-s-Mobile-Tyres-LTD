import { Router } from 'express';
import {
  listServices,
  getServiceBySlug,
  createService,
  updateService,
  deleteService,
} from '../controllers/serviceController.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAdmin, listServices);
router.get('/:slug', optionalAdmin, getServiceBySlug);
router.post('/', requireAdmin, createService);
router.put('/:id', requireAdmin, updateService);
router.delete('/:id', requireAdmin, deleteService);

export default router;
