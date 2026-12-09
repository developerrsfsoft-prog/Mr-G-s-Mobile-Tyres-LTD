import { Router } from 'express';
import { listFaqs, createFaq, updateFaq, deleteFaq } from '../controllers/faqController.js';
import {
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../controllers/testimonialController.js';
import {
  listGalleryImages,
  createGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
} from '../controllers/galleryController.js';
import {
  createEnquiry,
  listEnquiries,
  updateEnquiry,
  deleteEnquiry,
} from '../controllers/enquiryController.js';
import { getBusinessSettings, updateBusinessSettings } from '../controllers/settingsController.js';
import { getSeoSettings, updateSeoSettings } from '../controllers/seoController.js';
import { getDashboardOverview, getBackups, triggerBackup } from '../controllers/dashboardController.js';
import { uploadImage } from '../controllers/uploadController.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import { formSubmissionLimiter } from '../middleware/rateLimiter.js';
import { uploadImageMiddleware } from '../middleware/upload.js';

const router = Router();

// FAQs
router.get('/faqs', optionalAdmin, listFaqs);
router.post('/faqs', requireAdmin, createFaq);
router.put('/faqs/:id', requireAdmin, updateFaq);
router.delete('/faqs/:id', requireAdmin, deleteFaq);

// Testimonials
router.get('/testimonials', optionalAdmin, listTestimonials);
router.post('/testimonials', requireAdmin, createTestimonial);
router.put('/testimonials/:id', requireAdmin, updateTestimonial);
router.delete('/testimonials/:id', requireAdmin, deleteTestimonial);

// Gallery
router.get('/gallery', optionalAdmin, listGalleryImages);
router.post('/gallery', requireAdmin, createGalleryImage);
router.put('/gallery/:id', requireAdmin, updateGalleryImage);
router.delete('/gallery/:id', requireAdmin, deleteGalleryImage);

// Enquiries
router.post('/enquiries', formSubmissionLimiter, createEnquiry);
router.get('/enquiries', requireAdmin, listEnquiries);
router.put('/enquiries/:id', requireAdmin, updateEnquiry);
router.delete('/enquiries/:id', requireAdmin, deleteEnquiry);

// Business Settings
router.get('/settings', getBusinessSettings);
router.put('/settings', requireAdmin, updateBusinessSettings);

// SEO Settings
router.get('/seo', getSeoSettings);
router.put('/seo', requireAdmin, updateSeoSettings);

// Dashboard Overview & Backups
router.get('/dashboard/overview', requireAdmin, getDashboardOverview);
router.get('/dashboard/backups', requireAdmin, getBackups);
router.post('/dashboard/backups', requireAdmin, triggerBackup);

// Image Uploads
router.post('/uploads', requireAdmin, uploadImageMiddleware, uploadImage);

export default router;
