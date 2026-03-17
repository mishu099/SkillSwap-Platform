import express from 'express';
import {
  getUserProfile,
  updateProfile,
  getUserRatings
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   GET /api/users/:id
 * @desc    Get user profile by ID
 * @access  Public
 */
router.get('/:id', getUserProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Update own profile
 * @access  Private
 */
router.put('/profile', authenticate, updateProfile);

/**
 * @route   GET /api/users/:id/ratings
 * @desc    Get user's ratings
 * @access  Public
 */
router.get('/:id/ratings', getUserRatings);

export default router;
