import express from 'express';
import { getMatches, getMatchWithUser } from '../controllers/matchController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   GET /api/matches
 * @desc    Get matches for current user (bidirectional skill matching)
 * @access  Private
 * @query   city, country, category - Optional filters
 */
router.get('/', authenticate, getMatches);

/**
 * @route   GET /api/matches/:userId
 * @desc    Get match details with specific user
 * @access  Private
 */
router.get('/:userId', authenticate, getMatchWithUser);

export default router;
