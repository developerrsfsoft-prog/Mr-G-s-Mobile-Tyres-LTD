import { Router } from 'express';
import { listPages, getPageBySlug, createPage, updatePage } from '../controllers/pageController.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAdmin, listPages);
router.get('/:slug', optionalAdmin, getPageBySlug);
router.post('/', requireAdmin, createPage);
router.put('/:id', requireAdmin, updatePage);

export default router;
