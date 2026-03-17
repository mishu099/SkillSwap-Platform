import Rating from '../models/Rating.js';
import Request from '../models/Request.js';

// Submit a rating for a completed exchange
export const createRating = async (req, res) => {
  try {
    const { requestId, rateeId, rating, review, skillTaught } = req.body;
    const raterId = req.user._id;

    // Validate required fields
    if (!requestId || !rateeId || !rating || !skillTaught) {
      return res.status(400).json({
        success: false,
        message: 'Request ID, ratee, rating, and skill taught are required'
      });
    }

    // Validate rating value
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Check if request exists and is completed
    const request = await Request.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    if (request.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only rate completed exchanges'
      });
    }

    // Verify user is part of this request
    if (!request.involvesUser(raterId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not part of this exchange'
      });
    }

    // Verify ratee is the other party
    const expectedRateeId = request.sender.toString() === raterId.toString()
      ? request.receiver
      : request.sender;

    if (expectedRateeId.toString() !== rateeId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ratee for this request'
      });
    }

    // Can't rate yourself
    if (raterId.toString() === rateeId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot rate yourself'
      });
    }

    // Check if already rated
    const existingRating = await Rating.findOne({
      rater: raterId,
      request: requestId
    });

    if (existingRating) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this exchange'
      });
    }

    // Create rating
    const newRating = await Rating.create({
      rater: raterId,
      ratee: rateeId,
      request: requestId,
      rating,
      review,
      skillTaught
    });

    await newRating.populate([
      { path: 'rater', select: 'firstName lastName avatar' },
      { path: 'ratee', select: 'firstName lastName avatar' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      data: newRating
    });
  } catch (error) {
    console.error('Create rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit rating',
      error: error.message
    });
  }
};

// Get ratings for a specific user
export const getUserRatings = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const ratings = await Rating.find({ ratee: userId })
      .populate('rater', 'firstName lastName avatar')
      .populate('request', 'senderTeachSkill senderLearnSkill')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Rating.countDocuments({ ratee: userId });

    res.json({
      success: true,
      count: ratings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: ratings
    });
  } catch (error) {
    console.error('Get user ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ratings',
      error: error.message
    });
  }
};

// Get ratings for a specific request
export const getRequestRatings = async (req, res) => {
  try {
    const { requestId } = req.params;

    const ratings = await Rating.find({ request: requestId })
      .populate('rater', 'firstName lastName avatar')
      .populate('ratee', 'firstName lastName avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: ratings.length,
      data: ratings
    });
  } catch (error) {
    console.error('Get request ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch request ratings',
      error: error.message
    });
  }
};

// Get ratings given by current user
export const getMyRatings = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const ratings = await Rating.find({ rater: req.user._id })
      .populate('ratee', 'firstName lastName avatar')
      .populate('request', 'senderTeachSkill senderLearnSkill')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Rating.countDocuments({ rater: req.user._id });

    res.json({
      success: true,
      count: ratings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: ratings
    });
  } catch (error) {
    console.error('Get my ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your ratings',
      error: error.message
    });
  }
};

// Check if user can rate a specific request
export const canRateRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user._id;

    const request = await Request.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if request is completed
    if (request.status !== 'completed') {
      return res.json({
        success: true,
        canRate: false,
        reason: 'Request is not completed yet'
      });
    }

    // Check if user is part of request
    if (!request.involvesUser(userId)) {
      return res.json({
        success: true,
        canRate: false,
        reason: 'You are not part of this exchange'
      });
    }

    // Check if already rated
    const existingRating = await Rating.findOne({
      rater: userId,
      request: requestId
    });

    if (existingRating) {
      return res.json({
        success: true,
        canRate: false,
        reason: 'You have already rated this exchange',
        rating: existingRating
      });
    }

    // Determine who to rate
    const rateeId = request.sender.toString() === userId.toString()
      ? request.receiver
      : request.sender;

    res.json({
      success: true,
      canRate: true,
      rateeId,
      request
    });
  } catch (error) {
    console.error('Can rate request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check rating eligibility',
      error: error.message
    });
  }
};
