import express from 'express';
import * as ratingController from '../controllers/ratingController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// All rating routes require authentication
router.use(requireAuth);

// Create a rating
router.post('/', ratingController.createRating);

// Get ratings given by current user
router.get('/my-ratings', ratingController.getMyRatings);

// Get ratings for a specific user
router.get('/user/:userId', ratingController.getUserRatings);

// Get ratings for a specific request
router.get('/request/:requestId', ratingController.getRequestRatings);

// Check if user can rate a request
router.get('/can-rate/:requestId', ratingController.canRateRequest);

export default router;
