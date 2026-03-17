import express from 'express';
import * as requestController from '../controllers/requestController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// All request routes require authentication
router.use(requireAuth);

// Create a new request
router.post('/', requestController.createRequest);

// Get sent requests
router.get('/sent', requestController.getSentRequests);

// Get received requests
router.get('/received', requestController.getReceivedRequests);

// Get specific request
router.get('/:id', requestController.getRequestById);

// Accept a request
router.put('/:id/accept', requestController.acceptRequest);

// Reject a request
router.put('/:id/reject', requestController.rejectRequest);

// Complete a request
router.put('/:id/complete', requestController.completeRequest);

// Cancel a request
router.put('/:id/cancel', requestController.cancelRequest);

export default router;
