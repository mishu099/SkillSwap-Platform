import Request from '../models/Request.js';
import User from '../models/User.js';

// Create a new exchange request
export const createRequest = async (req, res) => {
  try {
    const { receiverId, senderTeachSkill, senderLearnSkill, message, proposedDate } = req.body;
    const senderId = req.user._id;

    // Validate required fields
    if (!receiverId || !senderTeachSkill || !senderLearnSkill) {
      return res.status(400).json({
        success: false,
        message: 'Receiver, teach skill, and learn skill are required'
      });
    }

    // Can't send request to yourself
    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a request to yourself'
      });
    }

    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver || !receiver.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found or inactive'
      });
    }

    // Check if sender has the skill they want to teach
    const senderHasSkillToTeach = req.user.skillsToTeach.some(
      skill => skill.skillName.toLowerCase() === senderTeachSkill.toLowerCase()
    );

    if (!senderHasSkillToTeach) {
      return res.status(400).json({
        success: false,
        message: `You don't have "${senderTeachSkill}" in your skills to teach`
      });
    }

    // Check if receiver has the skill sender wants to learn
    const receiverHasSkillToTeach = receiver.skillsToTeach.some(
      skill => skill.skillName.toLowerCase() === senderLearnSkill.toLowerCase()
    );

    if (!receiverHasSkillToTeach) {
      return res.status(400).json({
        success: false,
        message: `Receiver doesn't have "${senderLearnSkill}" in their skills to teach`
      });
    }

    // Check for existing pending request
    const existingRequest = await Request.findOne({
      sender: senderId,
      receiver: receiverId,
      senderTeachSkill,
      senderLearnSkill,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request with this user for these skills'
      });
    }

    // Create the request
    const request = await Request.create({
      sender: senderId,
      receiver: receiverId,
      senderTeachSkill,
      senderLearnSkill,
      message,
      proposedDate: proposedDate ? new Date(proposedDate) : undefined
    });

    // Populate sender and receiver details
    await request.populate([
      { path: 'sender', select: 'firstName lastName avatar location' },
      { path: 'receiver', select: 'firstName lastName avatar location' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Exchange request sent successfully',
      data: request
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create request',
      error: error.message
    });
  }
};

// Get all sent requests
export const getSentRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { sender: req.user._id };

    if (status && ['pending', 'accepted', 'rejected', 'completed', 'cancelled'].includes(status)) {
      query.status = status;
    }

    const requests = await Request.find(query)
      .populate('receiver', 'firstName lastName avatar location averageRating totalRatings')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    console.error('Get sent requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sent requests',
      error: error.message
    });
  }
};

// Get all received requests
export const getReceivedRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { receiver: req.user._id };

    if (status && ['pending', 'accepted', 'rejected', 'completed', 'cancelled'].includes(status)) {
      query.status = status;
    }

    const requests = await Request.find(query)
      .populate('sender', 'firstName lastName avatar location averageRating totalRatings')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    console.error('Get received requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch received requests',
      error: error.message
    });
  }
};

// Get a single request by ID
export const getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('sender', 'firstName lastName avatar location averageRating totalRatings skillsToTeach skillsToLearn')
      .populate('receiver', 'firstName lastName avatar location averageRating totalRatings skillsToTeach skillsToLearn');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is involved in this request
    if (!request.involvesUser(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this request'
      });
    }

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch request',
      error: error.message
    });
  }
};

// Accept a request
export const acceptRequest = async (req, res) => {
  try {
    const { responseMessage } = req.body;
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user can respond to this request
    if (!request.canRespond(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to respond to this request'
      });
    }

    request.status = 'accepted';
    request.acceptedAt = new Date();
    request.responseMessage = responseMessage;
    await request.save();

    await request.populate([
      { path: 'sender', select: 'firstName lastName avatar location' },
      { path: 'receiver', select: 'firstName lastName avatar location' }
    ]);

    res.json({
      success: true,
      message: 'Request accepted successfully',
      data: request
    });
  } catch (error) {
    console.error('Accept request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept request',
      error: error.message
    });
  }
};

// Reject a request
export const rejectRequest = async (req, res) => {
  try {
    const { responseMessage } = req.body;
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user can respond to this request
    if (!request.canRespond(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to respond to this request'
      });
    }

    request.status = 'rejected';
    request.rejectedAt = new Date();
    request.responseMessage = responseMessage;
    await request.save();

    await request.populate([
      { path: 'sender', select: 'firstName lastName avatar location' },
      { path: 'receiver', select: 'firstName lastName avatar location' }
    ]);

    res.json({
      success: true,
      message: 'Request rejected',
      data: request
    });
  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject request',
      error: error.message
    });
  }
};

// Mark request as completed
export const completeRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Both parties can mark as completed
    if (!request.involvesUser(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to complete this request'
      });
    }

    // Can only complete accepted requests
    if (request.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted requests can be marked as completed'
      });
    }

    request.status = 'completed';
    request.completedAt = new Date();
    await request.save();

    // Update completed exchanges count for both users
    await User.findByIdAndUpdate(request.sender, { $inc: { completedExchanges: 1 } });
    await User.findByIdAndUpdate(request.receiver, { $inc: { completedExchanges: 1 } });

    await request.populate([
      { path: 'sender', select: 'firstName lastName avatar location' },
      { path: 'receiver', select: 'firstName lastName avatar location' }
    ]);

    res.json({
      success: true,
      message: 'Request marked as completed. You can now rate this exchange!',
      data: request
    });
  } catch (error) {
    console.error('Complete request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete request',
      error: error.message
    });
  }
};

// Cancel a request
export const cancelRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Only sender can cancel, and only if pending or accepted
    if (!request.canModify(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this request'
      });
    }

    if (!['pending', 'accepted'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only pending or accepted requests can be cancelled'
      });
    }

    request.status = 'cancelled';
    request.cancelledAt = new Date();
    await request.save();

    await request.populate([
      { path: 'sender', select: 'firstName lastName avatar location' },
      { path: 'receiver', select: 'firstName lastName avatar location' }
    ]);

    res.json({
      success: true,
      message: 'Request cancelled successfully',
      data: request
    });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel request',
      error: error.message
    });
  }
};
