import User from '../models/User.js';
import Skill from '../models/Skill.js';

/**
 * Get user profile by ID
 * GET /api/users/:id
 */
export const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .populate('skillsToTeach.skillId', 'name category displayName')
      .populate('skillsToLearn.skillId', 'name category displayName');

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.status(200).json({
      user
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      error: 'Error fetching user profile',
      details: error.message
    });
  }
};

/**
 * Update own profile
 * PUT /api/users/profile
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id; // From auth middleware
    const { firstName, lastName, bio, location, avatar } = req.body;

    // Build update object with only provided fields
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (bio !== undefined) updateData.bio = bio;
    if (location !== undefined) updateData.location = location;
    if (avatar !== undefined) updateData.avatar = avatar;

    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('skillsToTeach.skillId', 'name category displayName')
      .populate('skillsToLearn.skillId', 'name category displayName');

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Error updating profile',
      details: error.message
    });
  }
};

/**
 * Get user's ratings
 * GET /api/users/:id/ratings
 */
export const getUserRatings = async (req, res) => {
  try {
    const { id } = req.params;

    // This will be implemented in Phase 6 with Rating model
    // For now, return empty array
    res.status(200).json({
      ratings: [],
      message: 'Ratings feature coming in Phase 6'
    });
  } catch (error) {
    console.error('Get user ratings error:', error);
    res.status(500).json({
      error: 'Error fetching ratings',
      details: error.message
    });
  }
};
